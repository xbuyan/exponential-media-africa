import test from 'node:test';
import assert from 'node:assert/strict';
import express from 'express';
import type { AddressInfo } from 'node:net';
import { createInquiryRouter } from './inquiry-routes.ts';
import { getInquiryStore } from './firebase-admin.ts';

type StoredRecord = Record<string, unknown>;

function createFakeStore() {
  const documents = new Map<string, StoredRecord>();
  let generatedId = 0;

  const collection = (name: string) => ({
    doc: (id?: string) => ({
      id: id ?? `generated-${++generatedId}`,
      path: `${name}/${id ?? `generated-${generatedId}`}`,
    }),
  });

  const db = {
    collection,
    runTransaction: async (callback: (transaction: any) => Promise<any>) => {
      const writes: Array<{ path: string; data: StoredRecord; merge: boolean }> = [];

      const transaction = {
        get: async (ref: { path: string }) => {
          const data = documents.get(ref.path);
          return {
            exists: Boolean(data),
            data: () => data,
          };
        },
        create: (ref: { path: string }, data: StoredRecord) => {
          writes.push({ path: ref.path, data, merge: false });
        },
        set: (ref: { path: string }, data: StoredRecord) => {
          writes.push({ path: ref.path, data, merge: true });
        },
      };

      const result = await callback(transaction);

      for (const write of writes) {
        if (!write.merge && documents.has(write.path)) {
          throw new Error(`Duplicate document: ${write.path}`);
        }
        documents.set(write.path, {
          ...(write.merge ? documents.get(write.path) : {}),
          ...write.data,
        });
      }

      return result;
    },
  };

  const store = {
    db,
    FieldValue: {
      serverTimestamp: () => ({ toMillis: () => Date.now() }),
    },
  } as unknown as NonNullable<Awaited<ReturnType<typeof getInquiryStore>>>;

  return {
    store,
    documents,
    inquiryCount: () =>
      [...documents.keys()].filter((key) => key.startsWith('inquiries/')).length,
  };
}

const validInquiry = {
  fullName: 'Test Contact',
  businessEmail: 'contact@example.com',
  companyName: 'Example Company',
  phone: '+254700123456',
  industry: 'Technology',
  requiredServices: ['Digital marketing'],
  estimatedBudget: 'KES 50,000–100,000',
  projectTimeline: 'Within one month',
  projectDescription: 'We need help improving our digital presence.',
  consentAccepted: true,
};

let routerTestId = 0;

async function withRouter(
  dependencies: Parameters<typeof createInquiryRouter>[0],
  run: (url: string) => Promise<void>,
) {
  const app = express();
  const mountPath = `/api-test-${++routerTestId}`;
  app.use(express.json());
  app.use(mountPath, createInquiryRouter(dependencies));

  const server = app.listen(0);

  try {
    await new Promise<void>((resolve, reject) => {
      server.once('listening', resolve);
      server.once('error', reject);
    });

    const address = server.address() as AddressInfo;
    await run(`http://127.0.0.1:${address.port}${mountPath}/inquiries`);
  } finally {
    await new Promise<void>((resolve, reject) => {
      server.close((error) => (error ? reject(error) : resolve()));
    });
  }
}

async function submit(
  url: string,
  key: string,
  payload: Record<string, unknown> = validInquiry,
) {
  return fetch(url, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Idempotency-Key': key,
    },
    body: JSON.stringify(payload),
  });
}

test('new inquiry is saved and triggers one email notification', async () => {
  const fake = createFakeStore();
  let notificationCalls = 0;

  await withRouter(
    {
      getInquiryStore: async () => fake.store,
      sendInquiryNotificationEmail: async () => {
        notificationCalls += 1;
        return { sent: true };
      },
    },
    async (url) => {
      const response = await submit(url, '11111111-1111-4111-8111-111111111111');
      const body = await response.json();

      assert.equal(response.status, 201);
      assert.equal(body.success, true);
      assert.match(body.referenceCode, /^EMA-\d{4}-[A-Z2-9]+$/);
      assert.equal(fake.inquiryCount(), 1);
      assert.equal(notificationCalls, 1);
    },
  );
});

test('duplicate inquiry returns its original reference without resending email', async () => {
  const fake = createFakeStore();
  let notificationCalls = 0;

  await withRouter(
    {
      getInquiryStore: async () => fake.store,
      sendInquiryNotificationEmail: async () => {
        notificationCalls += 1;
        return { sent: true };
      },
    },
    async (url) => {
      const key = '22222222-2222-4222-8222-222222222222';

      const firstResponse = await submit(url, key);
      const firstBody = await firstResponse.json();

      const duplicateResponse = await submit(url, key);
      const duplicateBody = await duplicateResponse.json();

      assert.equal(firstResponse.status, 201);
      assert.equal(duplicateResponse.status, 200);
      assert.equal(duplicateBody.referenceCode, firstBody.referenceCode);
      assert.equal(fake.inquiryCount(), 1);
      assert.equal(notificationCalls, 1);
    },
  );
});


test('honeypot submissions are rejected without persistence or email notification', async () => {
  const fake = createFakeStore();
  let notificationCalls = 0;

  await withRouter(
    {
      getInquiryStore: async () => fake.store,
      sendInquiryNotificationEmail: async () => {
        notificationCalls += 1;
        return { sent: true };
      },
    },
    async (url) => {
      const response = await submit(
        url,
        '44444444-4444-4444-8444-444444444444',
        { ...validInquiry, websiteHoneypot: 'automated submission' },
      );

      assert.equal(response.status, 400);
      assert.equal(fake.inquiryCount(), 0);
      assert.equal(notificationCalls, 0);
    },
  );
});

test('reusing an idempotency key with different inquiry details returns a conflict', async () => {
  const fake = createFakeStore();
  let notificationCalls = 0;

  await withRouter(
    {
      getInquiryStore: async () => fake.store,
      sendInquiryNotificationEmail: async () => {
        notificationCalls += 1;
        return { sent: true };
      },
    },
    async (url) => {
      const key = '55555555-5555-4555-8555-555555555555';
      const firstResponse = await submit(url, key);
      const conflictResponse = await submit(url, key, {
        ...validInquiry,
        projectDescription: 'A different project brief with different details.',
      });

      assert.equal(firstResponse.status, 201);
      assert.equal(conflictResponse.status, 409);
      assert.equal(fake.inquiryCount(), 1);
      assert.equal(notificationCalls, 1);
    },
  );
});

test('multiline descriptions and comparison characters survive sanitization and persistence', async () => {
  const fake = createFakeStore();
  const projectDescription = 'Campaign budget <5000 KES\n\nExpected reach > 1000 leads.';

  await withRouter(
    {
      getInquiryStore: async () => fake.store,
      sendInquiryNotificationEmail: async () => ({ sent: true }),
    },
    async (url) => {
      const response = await submit(
        url,
        '66666666-6666-4666-8666-666666666666',
        { ...validInquiry, projectDescription },
      );

      assert.equal(response.status, 201);

      const savedInquiry = [...fake.documents.entries()]
        .find(([path]) => path.startsWith('inquiries/'))?.[1];

      assert.ok(savedInquiry);
      assert.equal(savedInquiry.projectDescription, projectDescription);
    },
  );
});

test('email notification failure does not undo a saved inquiry or fail the response', async () => {
  const fake = createFakeStore();
  let notificationCalls = 0;

  await withRouter(
    {
      getInquiryStore: async () => fake.store,
      sendInquiryNotificationEmail: async () => {
        notificationCalls += 1;
        throw new Error('Simulated notification failure');
      },
    },
    async (url) => {
      const response = await submit(
        url,
        '33333333-3333-4333-8333-333333333333',
      );
      const body = await response.json();

      assert.equal(response.status, 201);
      assert.equal(body.success, true);
      assert.equal(fake.inquiryCount(), 1);
      assert.equal(notificationCalls, 1);
    },
  );
});
