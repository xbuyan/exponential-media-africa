import crypto from 'node:crypto';
import express from 'express';
import { z } from 'zod';
import { VERIFIED_CONTACT } from '../data/seedData.ts';
import { createRateLimiter } from '../lib/server-security.ts';
import { projectInquirySchema, sanitizeInquiryInput } from '../lib/validation.ts';
import { getInquiryStore } from './firebase-admin.ts';
import { logEvent } from '../lib/log.ts';
import { sendInquiryNotificationEmail } from '../lib/inquiry-email.ts';

const INQUIRY_IDEMPOTENCY_TTL_MS = 7 * 24 * 60 * 60 * 1000;
const inquiryPayloadSchema = projectInquirySchema.strict();
const idempotencyHeaderSchema = z.string().uuid();

type InquiryRouterDependencies = {
  getInquiryStore?: typeof getInquiryStore;
  sendInquiryNotificationEmail?: typeof sendInquiryNotificationEmail;
};

export function createInquiryRouter(
  dependencies: InquiryRouterDependencies = {},
): express.Router {
  const resolveInquiryStore = dependencies.getInquiryStore ?? getInquiryStore;
  const sendNotification = dependencies.sendInquiryNotificationEmail ?? sendInquiryNotificationEmail;
  const router = express.Router();

  router.post(
    '/inquiries',
    createRateLimiter(10 * 60 * 1000, 6),
    async (req, res) => {
      const parsed = inquiryPayloadSchema.safeParse(req.body);
      if (!parsed.success) {
        if (parsed.error.issues.some((issue) => issue.path[0] === 'websiteHoneypot')) {
          logEvent('warn', 'inquiry_honeypot_rejected', {});
        }
        return res.status(400).json({
          error: parsed.error.issues[0]?.message || 'Invalid inquiry submission.',
        });
      }

      const data = parsed.data;
      if (data.websiteHoneypot && data.websiteHoneypot.length > 0) {
        logEvent('warn', 'inquiry_honeypot_rejected', {});
        return res.status(400).json({
          error: 'Submission could not be accepted. Please check the form and try again.',
        });
      }

      const idempotencyKey = idempotencyHeaderSchema.safeParse(req.get('Idempotency-Key'));
      if (!idempotencyKey.success) {
        return res.status(400).json({ error: 'Please retry the form submission.' });
      }

      const normalizedResult = inquiryPayloadSchema.safeParse(sanitizeInquiryInput(data));
      if (!normalizedResult.success) {
        return res.status(400).json({
          error: normalizedResult.error.issues[0]?.message || 'Please check the submitted details.',
        });
      }

      const sanitizedPayload = {
        fullName: normalizedResult.data.fullName,
        businessEmail: normalizedResult.data.businessEmail,
        companyName: normalizedResult.data.companyName,
        phone: normalizedResult.data.phone,
        industry: normalizedResult.data.industry,
        requiredServices: normalizedResult.data.requiredServices,
        estimatedBudget: normalizedResult.data.estimatedBudget,
        projectTimeline: normalizedResult.data.projectTimeline,
        projectDescription: normalizedResult.data.projectDescription,
        consentAccepted: normalizedResult.data.consentAccepted,
        inquiryStatus: 'new' as const,
      };

      const store = await resolveInquiryStore();
      if (!store) {
        return res.status(503).json({
          error: `Online submission is temporarily unavailable. Your entries remain in this form; contact ${VERIFIED_CONTACT.email} or ${VERIFIED_CONTACT.primaryPhone}.`,
        });
      }

      const payloadHash = crypto
        .createHmac('sha256', idempotencyKey.data)
        .update(JSON.stringify(sanitizedPayload))
        .digest('hex');
      const idempotencyId = crypto.createHash('sha256').update(idempotencyKey.data).digest('hex');
      const idempotencyRef = store.db.collection('_inquiry_idempotency').doc(idempotencyId);
      const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

      try {
        for (let attempt = 0; attempt < 3; attempt += 1) {
          const suffix = Array.from(crypto.randomBytes(12), (byte) => chars[byte % chars.length]).join('');
          const proposedReference = `EMA-${new Date().getFullYear()}-${suffix}`;
          const inquiryRef = store.db.collection('inquiries').doc();
          const referenceRef = store.db.collection('_inquiry_references').doc(proposedReference);

          const result = await store.db.runTransaction(async (transaction) => {
            const previous = await transaction.get(idempotencyRef);
            if (previous.exists) {
              const saved = previous.data();
              const expiresAt = saved?.expiresAt;
              const createdAt = saved?.createdAt;
              const expiresAtMillis =
                expiresAt && typeof expiresAt.toMillis === 'function'
                  ? expiresAt.toMillis()
                  : createdAt && typeof createdAt.toMillis === 'function'
                    ? createdAt.toMillis() + INQUIRY_IDEMPOTENCY_TTL_MS
                    : null;
              const expired = expiresAtMillis !== null && expiresAtMillis <= Date.now();
              if (!expired) {
                if (saved?.payloadHash !== payloadHash || typeof saved?.referenceCode !== 'string') {
                  return { kind: 'conflict' as const };
                }
                return { kind: 'saved' as const, referenceCode: saved.referenceCode, duplicate: true };
              }
            }

            const reference = await transaction.get(referenceRef);
            if (reference.exists) return { kind: 'collision' as const };

            const createdAt = store.FieldValue.serverTimestamp();
            transaction.create(inquiryRef, {
              ...sanitizedPayload,
              referenceCode: proposedReference,
              createdAt,
            });
            const idempotencyRecord = {
              payloadHash,
              referenceCode: proposedReference,
              createdAt,
              expiresAt: new Date(Date.now() + INQUIRY_IDEMPOTENCY_TTL_MS),
            };
            if (previous.exists) transaction.set(idempotencyRef, idempotencyRecord);
            else transaction.create(idempotencyRef, idempotencyRecord);
            transaction.create(referenceRef, {
              inquiryId: inquiryRef.id,
              createdAt,
            });
            return { kind: 'saved' as const, referenceCode: proposedReference, duplicate: false };
          });

          if (result.kind === 'conflict') {
            return res.status(409).json({
              error: 'This submission key was already used for different form details. Please submit again.',
            });
          }
          if (result.kind === 'saved') {
            if (!result.duplicate) {
              try {
                const emailResult = await sendNotification({
                  ...sanitizedPayload,
                  referenceCode: result.referenceCode,
                });

                if (emailResult.sent) {
                  logEvent('info', 'inquiry_email_sent', {
                    status: emailResult.status ?? 200,
                  });
                } else {
                  logEvent('warn', 'inquiry_email_not_sent', {
                    skipped: emailResult.skipped === true,
                    ...(emailResult.status !== undefined ? { status: emailResult.status } : {}),
                    ...(emailResult.errorName ? { errorName: emailResult.errorName } : {}),
                  });
                }
              } catch {
                logEvent('warn', 'inquiry_email_attempt_failed', {});
              }
            }

            return res.status(result.duplicate ? 200 : 201).json({
              success: true,
              referenceCode: result.referenceCode,
            });
          }
        }
        return res.status(503).json({
          error: `We could not confirm that your inquiry was recorded. Your entries remain in this form; contact ${VERIFIED_CONTACT.email} or ${VERIFIED_CONTACT.primaryPhone}.`,
        });
      } catch {
        return res.status(503).json({
          error: `We could not confirm that your inquiry was recorded. Your entries remain in this form; contact ${VERIFIED_CONTACT.email} or ${VERIFIED_CONTACT.primaryPhone}.`,
        });
      }
    }
  );

  router.post(
    '/newsletter/validate',
    createRateLimiter(10 * 60 * 1000, 12),
    (_req, res) => {
      return res.status(410).json({
        error: 'Newsletter enrollment is currently unavailable. No subscription was created.',
      });
    }
  );

  return router;
}
