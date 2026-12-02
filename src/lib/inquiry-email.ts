import * as nodemailer from 'nodemailer';
import { EMAIL_PATTERN, sanitizeMultilineText, sanitizePlainText } from './validation.ts';
import { logEvent } from './log.ts';
const DEFAULT_TIMEOUT_MS = 8_000;

export interface InquiryEmailPayload {
  referenceCode: string;
  fullName: string;
  businessEmail: string;
  companyName: string;
  phone: string;
  industry: string;
  requiredServices: string[];
  estimatedBudget: string;
  projectTimeline: string;
  projectDescription: string;
}

export interface InquiryEmailResult {
  sent: boolean;
  skipped?: boolean;
  id?: string;
  status?: number;
  errorName?: string;
}

interface SmtpTransportConfig {
  host: string;
  port: number;
  secure: true;
  auth: { user: string; pass: string };
  tls: { rejectUnauthorized: true };
  connectionTimeout: number;
  greetingTimeout: number;
  socketTimeout: number;
}

interface InquiryEmailTransport {
  sendMail(message: {
    from: string;
    to: string;
    replyTo?: string;
    subject: string;
    text: string;
    html: string;
  }): Promise<{ messageId?: string }>;
  close(): void;
}

export interface SendInquiryEmailOptions {
  disabled?: boolean;
  env?: NodeJS.ProcessEnv;
  smtpTransportFactory?: (config: SmtpTransportConfig) => InquiryEmailTransport;
  timeoutMs?: number;
  logWarn?: (message: string) => void;
}

export function escapeHtml(value: string): string {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function isValidEmailAddress(value: string): boolean {
  const cleaned = sanitizePlainText(value).toLowerCase();
  return cleaned.length > 0 && cleaned.length <= 160 && EMAIL_PATTERN.test(cleaned) && !/[?#&\s\\]/.test(cleaned);
}

function normalizeFromHeader(value: string): string | null {
  const raw = String(value ?? '')
    .replace(/[\r\n\t\u0000-\u001F\u007F-\u009F]/g, '')
    .trim();
  if (!raw || raw.length > 200) return null;
  if (isValidEmailAddress(raw)) {
    return sanitizePlainText(raw).toLowerCase();
  }
  const angleMatch = /^([^<>]{1,100})<([^<>\s]+)>$/.exec(raw);
  if (!angleMatch) return null;
  const displayName = sanitizePlainText(angleMatch[1]);
  const address = sanitizePlainText(angleMatch[2]).toLowerCase();
  if (!displayName || !isValidEmailAddress(address)) {
    return null;
  }
  return `${displayName} <${address}>`;
}

export function buildInquiryEmailContent(inquiry: InquiryEmailPayload): {
  subject: string;
  text: string;
  html: string;
} {
  const referenceCode = sanitizePlainText(inquiry.referenceCode);
  const fullName = sanitizePlainText(inquiry.fullName);
  const businessEmail = sanitizePlainText(inquiry.businessEmail).toLowerCase();
  const companyName = sanitizePlainText(inquiry.companyName);
  const phone = sanitizePlainText(inquiry.phone);
  const industry = sanitizePlainText(inquiry.industry);
  const requiredServices = inquiry.requiredServices
    .map((service) => sanitizePlainText(service))
    .filter(Boolean);
  const estimatedBudget = sanitizePlainText(inquiry.estimatedBudget);
  const projectTimeline = sanitizePlainText(inquiry.projectTimeline);
  const projectDescription = sanitizeMultilineText(inquiry.projectDescription);

  const subject = `New Project Inquiry (${referenceCode}) — ${companyName || fullName}`;

  const text = [
    'New Project Inquiry — Exponential Marketing Agency',
    '--------------------------------------------------',
    `Reference Code: ${referenceCode}`,
    `Full Name: ${fullName}`,
    `Business Email: ${businessEmail}`,
    `Company / Organisation: ${companyName}`,
    `Telephone Number: ${phone}`,
    `Industry: ${industry}`,
    `Estimated Budget: ${estimatedBudget}`,
    `Project Timeline: ${projectTimeline}`,
    `Required Services: ${requiredServices.join(', ')}`,
    '',
    'Project Description & Objectives:',
    projectDescription,
  ].join('\n');

  const rows: Array<[string, string]> = [
    ['Reference Code', referenceCode],
    ['Full Name', fullName],
    ['Business Email', businessEmail],
    ['Company / Organisation', companyName],
    ['Telephone Number', phone],
    ['Industry', industry],
    ['Estimated Budget', estimatedBudget],
    ['Project Timeline', projectTimeline],
    ['Required Services', requiredServices.join(', ')],
  ];

  const rowsHtml = rows
    .map(
      ([label, val]) =>
        `<tr>
          <td style="padding:10px 14px;border-bottom:1px solid #f0e4e4;font-weight:600;color:#5c3a3c;width:210px;vertical-align:top;">${escapeHtml(label)}</td>
          <td style="padding:10px 14px;border-bottom:1px solid #f0e4e4;color:#1a0809;vertical-align:top;">${escapeHtml(val)}</td>
        </tr>`
    )
    .join('');

  const html = `<!doctype html>
<html lang="en">
  <body style="margin:0;padding:24px;background-color:#faf5f5;font-family:Arial,Helvetica,sans-serif;color:#1a0809;">
    <table role="presentation" cellpadding="0" cellspacing="0" width="100%" style="max-width:640px;margin:0 auto;background:#ffffff;border-radius:10px;overflow:hidden;border:1px solid #f0dede;">
      <tr>
        <td style="background:#b81118;color:#ffffff;padding:22px 24px;">
          <div style="font-size:12px;letter-spacing:0.08em;text-transform:uppercase;opacity:0.9;">Exponential Marketing Agency</div>
          <h1 style="margin:6px 0 0;font-size:20px;line-height:1.3;">New Project Inquiry</h1>
        </td>
      </tr>
      <tr>
        <td style="padding:18px 24px 8px;">
          <table role="presentation" cellpadding="0" cellspacing="0" width="100%" style="border-collapse:collapse;font-size:14px;">
            ${rowsHtml}
          </table>
        </td>
      </tr>
      <tr>
        <td style="padding:16px 24px 24px;">
          <div style="font-size:12px;font-weight:700;text-transform:uppercase;letter-spacing:0.05em;color:#b81118;margin-bottom:8px;">
            Project Description &amp; Objectives
          </div>
          <div style="padding:14px;background:#faf5f5;border-radius:8px;font-size:14px;line-height:1.6;color:#1a0809;white-space:pre-wrap;">${escapeHtml(projectDescription)}</div>
        </td>
      </tr>
    </table>
  </body>
</html>`;

  return { subject, text, html };
}

export async function sendInquiryNotificationEmail(
  inquiry: InquiryEmailPayload,
  options: SendInquiryEmailOptions = {}
): Promise<InquiryEmailResult> {
  if (options.disabled) {
    return { sent: false, skipped: true };
  }

  const env = options.env ?? process.env;
  const logWarn =
    options.logWarn ??
    ((message: string) =>
      logEvent('warn', 'inquiry_email_configuration_warning', { message }));

  const host = env.SMTP_HOST?.trim() ?? '';
  const port = Number(env.SMTP_PORT);
  const secure = env.SMTP_SECURE?.trim().toLowerCase() === 'true';
  const user = env.SMTP_USER?.trim() ?? '';
  const password = env.SMTP_PASSWORD ?? '';

  if (!host || host.length > 253 || /[\s\u0000-\u001f]/.test(host)) {
    logWarn('[inquiries] Email notification skipped: SMTP_HOST is missing or invalid.');
    return { sent: false, skipped: true };
  }

  if (!Number.isInteger(port) || port < 1 || port > 65535 || !secure) {
    logWarn('[inquiries] Email notification skipped: SMTP_PORT or SMTP_SECURE is invalid; secure TLS is required.');
    return { sent: false, skipped: true };
  }

  if (!user || !password) {
    logWarn('[inquiries] Email notification skipped: SMTP_USER or SMTP_PASSWORD is not configured.');
    return { sent: false, skipped: true };
  }

  const configuredTo = env.INQUIRY_TO_EMAIL?.trim() ?? '';
  if (!isValidEmailAddress(configuredTo)) {
    logWarn('[inquiries] Email notification skipped: INQUIRY_TO_EMAIL is missing or invalid.');
    return { sent: false, skipped: true };
  }

  const fromHeader = normalizeFromHeader(env.INQUIRY_FROM_EMAIL ?? '');
  if (!fromHeader) {
    logWarn('[inquiries] Email notification skipped: INQUIRY_FROM_EMAIL is missing or invalid.');
    return { sent: false, skipped: true };
  }

  const timeoutMs = options.timeoutMs ?? DEFAULT_TIMEOUT_MS;
  if (!Number.isInteger(timeoutMs) || timeoutMs < 1) {
    logWarn('[inquiries] Email notification skipped: SMTP timeout configuration is invalid.');
    return { sent: false, skipped: true };
  }

  const { subject, text, html } = buildInquiryEmailContent(inquiry);
  const replyTo = isValidEmailAddress(inquiry.businessEmail)
    ? sanitizePlainText(inquiry.businessEmail).toLowerCase()
    : undefined;

  const config: SmtpTransportConfig = {
    host,
    port,
    secure: true,
    auth: { user, pass: password },
    tls: { rejectUnauthorized: true },
    connectionTimeout: timeoutMs,
    greetingTimeout: timeoutMs,
    socketTimeout: timeoutMs,
  };

  let transport: InquiryEmailTransport | undefined;

  try {
    const factory = options.smtpTransportFactory ??
      ((smtpConfig: SmtpTransportConfig) =>
        nodemailer.createTransport(smtpConfig));

    transport = factory(config);

    const result = await transport.sendMail({
      from: fromHeader,
      to: sanitizePlainText(configuredTo).toLowerCase(),
      ...(replyTo ? { replyTo } : {}),
      subject,
      text,
      html,
    });

    return {
      sent: true,
      ...(typeof result.messageId === 'string' ? { id: result.messageId } : {}),
    };
  } catch {
    logWarn('[inquiries] Email notification failed: SMTP delivery failed.');
    return { sent: false };
  } finally {
    try {
      transport?.close();
    } catch {
      // Closing a failed SMTP transport must not affect inquiry processing.
    }
  }
}
