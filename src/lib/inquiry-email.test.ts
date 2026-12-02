import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildInquiryEmailContent,
  escapeHtml,
  sendInquiryNotificationEmail,
  type InquiryEmailPayload,
} from './inquiry-email.ts';

const sampleInquiry: InquiryEmailPayload = {
  referenceCode: 'EMA-2026-ABCDEF123456',
  fullName: 'Achieng Otieno',
  businessEmail: 'Achieng.Otieno@Example.co.ke',
  companyName: 'Savanna & Sons "Kenya" Ltd',
  phone: '+254 712 345 678',
  industry: 'Retail & Convenience',
  requiredServices: ['Social Media Management', 'Brand Activation'],
  estimatedBudget: 'KES 400,000 – 1,000,000',
  projectTimeline: '1 – 2 Months',
  projectDescription: "Launch campaign for Nairobi & Mombasa stores with <script>alert('xss')</script> safety.",
};

test('escapeHtml neutralizes HTML special characters', () => {
  assert.equal(
    escapeHtml(`<a href="x" title='y'>&</a>`),
    '&lt;a href=&quot;x&quot; title=&#39;y&#39;&gt;&amp;&lt;/a&gt;'
  );
});

test('buildInquiryEmailContent formats text and escapes HTML fields', () => {
  const content = buildInquiryEmailContent(sampleInquiry);
  assert.equal(
    content.subject,
    'New Project Inquiry (EMA-2026-ABCDEF123456) — Savanna & Sons "Kenya" Ltd'
  );
  assert.match(content.text, /Reference Code: EMA-2026-ABCDEF123456/);
  assert.match(content.text, /Required Services: Social Media Management, Brand Activation/);
  assert.equal(content.html.includes('<script>'), false);
  assert.equal(content.html.includes('Savanna &amp; Sons &quot;Kenya&quot; Ltd'), true);
});

test('buildInquiryEmailContent preserves comparison characters like Budget <5000 KES and escapes them in HTML', () => {
  const content = buildInquiryEmailContent({
    ...sampleInquiry,
    projectDescription: 'Budget <5000 KES and target >1000 leads for launch.',
  });
  assert.equal(content.text.includes('Budget <5000 KES and target >1000 leads for launch.'), true);
  assert.equal(
    content.html.includes('Budget &lt;5000 KES and target &gt;1000 leads for launch.'),
    true
  );
});


const smtpEnv = {
  SMTP_HOST: 'mail.exponentialmedia.africa',
  SMTP_PORT: '465',
  SMTP_SECURE: 'true',
  SMTP_USER: 'website-notifications@exponentialmedia.africa',
  SMTP_PASSWORD: 'test-secret-not-for-logging',
  INQUIRY_TO_EMAIL: 'Info@ExponentialMedia.Africa',
  INQUIRY_FROM_EMAIL: 'EMA Website Notifications <website-notifications@exponentialmedia.africa>',
};

test('sendInquiryNotificationEmail skips when disabled or SMTP configuration is missing', async () => {
  let called = false;
  const factory = () => {
    called = true;
    throw new Error('Transport must not be created');
  };

  const missing = await sendInquiryNotificationEmail(sampleInquiry, {
    env: {},
    smtpTransportFactory: factory,
  });
  const disabled = await sendInquiryNotificationEmail(sampleInquiry, {
    env: smtpEnv,
    disabled: true,
    smtpTransportFactory: factory,
  });

  assert.deepEqual(missing, { sent: false, skipped: true });
  assert.deepEqual(disabled, { sent: false, skipped: true });
  assert.equal(called, false);
});

test('sendInquiryNotificationEmail requires secure TLS and valid SMTP settings', async () => {
  let called = false;
  const warnings: string[] = [];
  const factory = () => {
    called = true;
    throw new Error('Transport must not be created');
  };

  for (const env of [
    { ...smtpEnv, SMTP_SECURE: 'false' },
    { ...smtpEnv, SMTP_PORT: 'invalid' },
    { ...smtpEnv, SMTP_HOST: '' },
    { ...smtpEnv, SMTP_PASSWORD: '' },
  ]) {
    const result = await sendInquiryNotificationEmail(sampleInquiry, {
      env,
      smtpTransportFactory: factory,
      logWarn: (message) => warnings.push(message),
    });
    assert.deepEqual(result, { sent: false, skipped: true });
  }

  assert.equal(called, false);
  assert.equal(warnings.length, 4);
});

test('sendInquiryNotificationEmail sends sanitized content through the configured SMTP transport', async () => {
  let capturedConfig: Record<string, unknown> = {};
  let capturedMessage: Record<string, unknown> = {};
  let closed = false;

  const result = await sendInquiryNotificationEmail(sampleInquiry, {
    env: smtpEnv,
    smtpTransportFactory: (config) => {
      capturedConfig = config as unknown as Record<string, unknown>;
      return {
        sendMail: async (message) => {
          capturedMessage = message;
          return { messageId: 'smtp-message-123' };
        },
        close: () => { closed = true; },
      };
    },
  });

  assert.deepEqual(result, { sent: true, id: 'smtp-message-123' });
  assert.equal(capturedConfig.host, 'mail.exponentialmedia.africa');
  assert.equal(capturedConfig.port, 465);
  assert.equal(capturedConfig.secure, true);
  assert.deepEqual(capturedConfig.tls, { rejectUnauthorized: true });
  assert.deepEqual(capturedConfig.auth, {
    user: 'website-notifications@exponentialmedia.africa',
    pass: 'test-secret-not-for-logging',
  });

  assert.equal(
    capturedMessage.from,
    'EMA Website Notifications <website-notifications@exponentialmedia.africa>'
  );
  assert.equal(capturedMessage.to, 'info@exponentialmedia.africa');
  assert.equal(capturedMessage.replyTo, 'achieng.otieno@example.co.ke');
  assert.match(String(capturedMessage.text), /EMA-2026-ABCDEF123456/);
  assert.equal(String(capturedMessage.html).includes('<script>'), false);
  assert.equal(closed, true);
});

test('sendInquiryNotificationEmail omits an invalid Reply-To address', async () => {
  let capturedMessage: Record<string, unknown> = {};

  const result = await sendInquiryNotificationEmail(
    { ...sampleInquiry, businessEmail: 'invalid-address' },
    {
      env: smtpEnv,
      smtpTransportFactory: () => ({
        sendMail: async (message) => {
          capturedMessage = message;
          return {};
        },
        close: () => {},
      }),
    }
  );

  assert.deepEqual(result, { sent: true });
  assert.equal('replyTo' in capturedMessage, false);
});

test('sendInquiryNotificationEmail safely handles SMTP failures without exposing credentials', async () => {
  const warnings: string[] = [];
  const result = await sendInquiryNotificationEmail(sampleInquiry, {
    env: smtpEnv,
    smtpTransportFactory: () => ({
      sendMail: async () => {
        throw new Error('Authentication failed: test-secret-not-for-logging');
      },
      close: () => {},
    }),
    logWarn: (message) => warnings.push(message),
  });

  assert.deepEqual(result, { sent: false });
  assert.equal(warnings.length, 1);
  assert.equal(warnings[0].includes('test-secret-not-for-logging'), false);
});
