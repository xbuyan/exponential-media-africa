import express from 'express';
import { z } from 'zod';
import { isRoleRecord, mayProvisionRole, mayRemoveActiveAdmin } from '../lib/admin-auth.ts';
import { createRateLimiter } from '../lib/server-security.ts';
import { DOC_ID_PATTERN, sanitizePlainText } from '../lib/validation.ts';
import { getAdminServices, getPrincipal, isActiveAdminRecord, requireRole } from './firebase-admin.ts';

const provisionRoleSchema = z
  .object({
    uid: z.string().min(1).max(128).regex(DOC_ID_PATTERN),
    role: z.enum(['editor', 'admin']),
  })
  .strict();

const updateRoleSchema = z
  .object({
    role: z.enum(['editor', 'admin']).optional(),
    active: z.boolean().optional(),
  })
  .strict()
  .refine((value) => value.role !== undefined || value.active !== undefined);

const inquiryStatusSchema = z
  .object({
    inquiryStatus: z.enum(['new', 'reviewing', 'contacted', 'archived']),
  })
  .strict();

export function createAdminRouter(): express.Router {
  const router = express.Router();
  router.use(createRateLimiter(5 * 60 * 1000, 40));

  router.post('/roles', requireRole('admin'), async (req, res) => {
    const parsed = provisionRoleSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: 'A valid user ID and role are required.' });
    }
    const principal = getPrincipal(req);
    if (!mayProvisionRole(principal, parsed.data.uid)) {
      return res.status(409).json({ error: 'Administrators cannot provision their own account.' });
    }
    const services = await getAdminServices();
    if (!services) {
      return res.status(503).json({ error: 'Role management is temporarily unavailable.' });
    }

    let targetAccount;
    try {
      targetAccount = await services.auth.getUser(parsed.data.uid);
    } catch (error) {
      const code =
        error && typeof error === 'object' && 'code' in error
          ? String((error as { code: unknown }).code)
          : '';
      return res.status(code === 'auth/user-not-found' ? 404 : 503).json({
        error:
          code === 'auth/user-not-found'
            ? 'The Firebase account was not found.'
            : 'The account could not be verified.',
      });
    }
    if (targetAccount.disabled || !targetAccount.emailVerified || !targetAccount.email) {
      return res.status(400).json({ error: 'The target account must be enabled and have a verified email.' });
    }
    if (!z.string().email().max(160).safeParse(targetAccount.email).success) {
      return res.status(400).json({
        error: 'The target account email is outside the supported role-record format.',
      });
    }
    if (parsed.data.role === 'admin' && !targetAccount.multiFactor?.enrolledFactors?.length) {
      return res.status(400).json({
        error: 'Administrator accounts must enroll a Firebase multi-factor authentication method first.',
      });
    }

    const users = services.db.collection('users');
    const controlRef = services.db.collection('_admin_control').doc('active_admins');
    const targetRef = users.doc(parsed.data.uid);
    const auditRef = services.db.collection('audit_logs').doc();
    try {
      const result = await services.db.runTransaction(async (transaction) => {
        await transaction.get(controlRef);
        const usersSnapshot = await transaction.get(users);
        const actorSnapshot = usersSnapshot.docs.find((doc) => doc.id === principal.uid);
        const actorRoleRecord =
          actorSnapshot && isRoleRecord(actorSnapshot.id, actorSnapshot.data())
            ? actorSnapshot.data()
            : null;
        if (!actorRoleRecord || !actorRoleRecord.active || actorRoleRecord.role !== 'admin') {
          return { kind: 'forbidden' as const };
        }

        const existingSnapshot = usersSnapshot.docs.find((doc) => doc.id === parsed.data.uid);
        if (existingSnapshot) return { kind: 'exists' as const };
        const activeAdminCount = usersSnapshot.docs.filter((doc) => isActiveAdminRecord(doc.data())).length;
        if (usersSnapshot.size > 450) return { kind: 'too_many' as const };

        const timestamp = services.FieldValue.serverTimestamp();
        const safeDisplayName =
          sanitizePlainText(targetAccount.displayName || '').slice(0, 120) ||
          targetAccount.email!.slice(0, 120);
        transaction.create(targetRef, {
          uid: parsed.data.uid,
          email: targetAccount.email!.toLowerCase(),
          displayName: safeDisplayName,
          role: parsed.data.role,
          active: true,
          createdAt: timestamp,
          createdBy: principal.uid,
          updatedAt: timestamp,
          updatedBy: principal.uid,
        });
        transaction.set(controlRef, {
          activeAdminCount: activeAdminCount + (parsed.data.role === 'admin' ? 1 : 0),
          updatedAt: timestamp,
        });
        transaction.create(auditRef, {
          actorUid: principal.uid,
          actorEmail: principal.email,
          actorRole: 'admin',
          action: 'PROVISION_ROLE',
          targetCollection: 'users',
          targetId: parsed.data.uid,
          outcome: 'success',
          summary: `Provisioned ${parsed.data.role} role.`,
          createdAt: timestamp,
        });
        return { kind: 'created' as const };
      });
      if (result.kind === 'forbidden') {
        return res.status(403).json({ error: 'Administrator authorization changed. Sign in again and retry.' });
      }
      if (result.kind === 'exists') {
        return res.status(409).json({ error: 'A role record already exists for this account.' });
      }
      if (result.kind === 'too_many') {
        return res.status(503).json({ error: 'Role management requires an administrator review.' });
      }
      return res.status(201).json({ success: true, uid: parsed.data.uid, role: parsed.data.role, active: true });
    } catch {
      return res.status(503).json({ error: 'Role provisioning did not complete. Please retry.' });
    }
  });

  router.patch('/roles/:uid', requireRole('admin'), async (req, res) => {
    const parsed = updateRoleSchema.safeParse(req.body);
    const uid = req.params.uid;
    if (!parsed.success || !DOC_ID_PATTERN.test(uid)) {
      return res.status(400).json({ error: 'A valid role update is required.' });
    }
    const principal = getPrincipal(req);
    if (uid === principal.uid) {
      return res.status(409).json({ error: 'Administrators cannot change their own role or active state.' });
    }
    const services = await getAdminServices();
    if (!services) {
      return res.status(503).json({ error: 'Role management is temporarily unavailable.' });
    }

    let targetAccount;
    try {
      targetAccount = await services.auth.getUser(uid);
    } catch (error) {
      const code =
        error && typeof error === 'object' && 'code' in error
          ? String((error as { code: unknown }).code)
          : '';
      if (code === 'auth/user-not-found' && parsed.data.active === false) {
        targetAccount = null;
      } else {
        return res.status(code === 'auth/user-not-found' ? 404 : 503).json({
          error:
            code === 'auth/user-not-found'
              ? 'The Firebase account was not found.'
              : 'The account could not be verified.',
        });
      }
    }
    if (
      parsed.data.active !== false &&
      (!targetAccount ||
        targetAccount.disabled ||
        !targetAccount.emailVerified ||
        !targetAccount.email ||
        !z.string().email().max(160).safeParse(targetAccount.email).success)
    ) {
      return res.status(400).json({
        error: 'The target account must be enabled and have a verified email before activation.',
      });
    }
    if (
      parsed.data.active !== false &&
      parsed.data.role === 'admin' &&
      !targetAccount?.multiFactor?.enrolledFactors?.length
    ) {
      return res.status(400).json({
        error: 'Administrator accounts must enroll a Firebase multi-factor authentication method first.',
      });
    }

    const users = services.db.collection('users');
    const controlRef = services.db.collection('_admin_control').doc('active_admins');
    const targetRef = users.doc(uid);
    const auditRef = services.db.collection('audit_logs').doc();
    try {
      const result = await services.db.runTransaction(async (transaction) => {
        await transaction.get(controlRef);
        const usersSnapshot = await transaction.get(users);
        if (usersSnapshot.size > 450) return { kind: 'too_many' as const };
        const actorSnapshot = usersSnapshot.docs.find((doc) => doc.id === principal.uid);
        const actorRecord =
          actorSnapshot && isRoleRecord(actorSnapshot.id, actorSnapshot.data())
            ? actorSnapshot.data()
            : null;
        if (!actorRecord || !actorRecord.active || actorRecord.role !== 'admin') {
          return { kind: 'forbidden' as const };
        }
        const targetSnapshot = usersSnapshot.docs.find((doc) => doc.id === uid);
        if (!targetSnapshot) return { kind: 'missing' as const };
        const current = isRoleRecord(uid, targetSnapshot.data()) ? targetSnapshot.data() : null;
        if (!current) return { kind: 'malformed' as const };

        const nextRole = parsed.data.role ?? current.role;
        const nextActive = parsed.data.active ?? current.active;
        if (nextActive && nextRole === 'admin' && !targetAccount?.multiFactor?.enrolledFactors?.length) {
          return { kind: 'mfa_required' as const };
        }
        if (nextRole === current.role && nextActive === current.active) {
          return { kind: 'unchanged' as const, role: current.role, active: current.active };
        }
        const activeAdminCount = usersSnapshot.docs.filter((doc) => isActiveAdminRecord(doc.data())).length;
        if (!mayRemoveActiveAdmin(activeAdminCount, current.role, current.active, nextRole, nextActive)) {
          return { kind: 'last_admin' as const };
        }

        const timestamp = services.FieldValue.serverTimestamp();
        const safeDisplayName =
          sanitizePlainText(targetAccount?.displayName || '').slice(0, 120) ||
          targetAccount?.email?.slice(0, 120) ||
          current.displayName;
        transaction.update(targetRef, {
          role: nextRole,
          active: nextActive,
          email: (
            targetAccount?.email && targetAccount.email.length <= 160
              ? targetAccount.email
              : current.email
          ).toLowerCase(),
          displayName: safeDisplayName,
          updatedAt: timestamp,
          updatedBy: principal.uid,
        });
        transaction.set(controlRef, {
          activeAdminCount:
            activeAdminCount +
            (nextRole === 'admin' && nextActive ? 1 : 0) -
            (current.role === 'admin' && current.active ? 1 : 0),
          updatedAt: timestamp,
        });
        transaction.create(auditRef, {
          actorUid: principal.uid,
          actorEmail: principal.email,
          actorRole: 'admin',
          action: nextActive ? 'UPDATE_ROLE' : 'DEACTIVATE_ROLE',
          targetCollection: 'users',
          targetId: uid,
          outcome: 'success',
          summary: `Set role to ${nextRole}; active=${nextActive}.`,
          createdAt: timestamp,
        });
        return { kind: 'updated' as const, role: nextRole, active: nextActive };
      });
      if (result.kind === 'forbidden') {
        return res.status(403).json({ error: 'Administrator authorization changed. Sign in again and retry.' });
      }
      if (result.kind === 'missing') {
        return res.status(404).json({ error: 'No role record exists for this account.' });
      }
      if (result.kind === 'malformed') {
        return res.status(409).json({ error: 'The role record is invalid and requires owner recovery.' });
      }
      if (result.kind === 'last_admin') {
        return res.status(409).json({ error: 'The last active administrator cannot be deactivated or demoted.' });
      }
      if (result.kind === 'mfa_required') {
        return res.status(400).json({
          error: 'Administrator accounts must enroll a Firebase multi-factor authentication method first.',
        });
      }
      if (result.kind === 'too_many') {
        return res.status(503).json({ error: 'Role management requires an administrator review.' });
      }
      return res.json({ success: true, uid, role: result.role, active: result.active });
    } catch {
      return res.status(503).json({ error: 'Role update did not complete. Please retry.' });
    }
  });

  router.patch('/inquiries/:inquiryId/status', requireRole('admin'), async (req, res) => {
    const inquiryId = req.params.inquiryId;
    const parsed = inquiryStatusSchema.safeParse(req.body);
    if (!DOC_ID_PATTERN.test(inquiryId) || !parsed.success) {
      return res.status(400).json({ error: 'A valid inquiry status update is required.' });
    }
    const principal = getPrincipal(req);
    const services = await getAdminServices();
    if (!services) {
      return res.status(503).json({ error: 'Inquiry management is temporarily unavailable.' });
    }
    const actorRef = services.db.collection('users').doc(principal.uid);
    const inquiryRef = services.db.collection('inquiries').doc(inquiryId);
    const auditRef = services.db.collection('audit_logs').doc();
    try {
      const result = await services.db.runTransaction(async (transaction) => {
        const [actorSnapshot, inquirySnapshot] = await Promise.all([
          transaction.get(actorRef),
          transaction.get(inquiryRef),
        ]);
        const actorRecord =
          actorSnapshot.exists && isRoleRecord(principal.uid, actorSnapshot.data())
            ? actorSnapshot.data()
            : null;
        if (!actorRecord || !actorRecord.active || actorRecord.role !== 'admin') {
          return { kind: 'forbidden' as const };
        }
        if (!inquirySnapshot.exists) return { kind: 'missing' as const };
        const previousStatus = inquirySnapshot.get('inquiryStatus');
        transaction.update(inquiryRef, { inquiryStatus: parsed.data.inquiryStatus });
        const timestamp = services.FieldValue.serverTimestamp();
        transaction.create(auditRef, {
          actorUid: principal.uid,
          actorEmail: principal.email,
          actorRole: 'admin',
          action: 'UPDATE_INQUIRY_STATUS',
          targetCollection: 'inquiries',
          targetId: inquiryId,
          outcome: 'success',
          summary: `Inquiry status changed from ${String(previousStatus)} to ${parsed.data.inquiryStatus}.`,
          createdAt: timestamp,
        });
        return { kind: 'updated' as const };
      });
      if (result.kind === 'forbidden') {
        return res.status(403).json({ error: 'Administrator authorization changed. Sign in again and retry.' });
      }
      if (result.kind === 'missing') {
        return res.status(404).json({ error: 'Inquiry not found.' });
      }
      return res.json({ success: true, inquiryId, inquiryStatus: parsed.data.inquiryStatus });
    } catch {
      return res.status(503).json({ error: 'Inquiry status update did not complete. Please retry.' });
    }
  });

  return router;
}
