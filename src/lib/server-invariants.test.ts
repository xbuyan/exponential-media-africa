import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

// Structural guard: Firebase Admin initialization belongs to the Firebase
// server module. Routes must obtain services through its guarded accessors.
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const rawFirebaseSource = fs.readFileSync(
  path.join(ROOT, 'src/server/firebase-admin.ts'),
  'utf8',
);
// Ignore type-only import() annotations; they do not initialize Firebase Admin.
const firebaseSource = rawFirebaseSource
  .split('\n')
  .filter((line) => !/^\s*(auth|db|FieldValue)\s*:\s*(typeof\s+)?import\(/.test(line))
  .join('\n');
const serverSource = fs.readFileSync(path.join(ROOT, 'server.ts'), 'utf8');
const adminRoutesSource = fs.readFileSync(
  path.join(ROOT, 'src/server/admin-routes.ts'),
  'utf8',
);

function functionBody(source: string, name: string): string {
  const start = source.indexOf(`function ${name}(`);
  assert.notEqual(start, -1, `${name} not found`);

  const open = source.indexOf('{', source.indexOf(')', start));
  assert.notEqual(open, -1, `Opening brace for ${name} not found`);

  let depth = 0;
  for (let index = open; index < source.length; index += 1) {
    if (source[index] === '{') depth += 1;
    if (source[index] === '}') {
      depth -= 1;
      if (depth === 0) return source.slice(open, index + 1);
    }
  }

  throw new Error(`Unbalanced braces in ${name}`);
}

test('Firebase Admin is initialized in exactly one place', () => {
  for (const marker of [
    "import('firebase-admin/app')",
    "import('firebase-admin/auth')",
    "import('firebase-admin/firestore')",
    'getFirestore(',
    'getAuth(',
    'initializeApp(',
  ]) {
    assert.equal(
      firebaseSource.split(marker).length - 1,
      1,
      `${marker} must appear exactly once in firebase-admin.ts`,
    );
  }

  const init = functionBody(firebaseSource, 'initAdminServices');

  for (const marker of [
    "import('firebase-admin/app')",
    "import('firebase-admin/auth')",
    "import('firebase-admin/firestore')",
    'getFirestore(',
    'getAuth(',
    'initializeApp(',
  ]) {
    assert.ok(init.includes(marker), `${marker} must live inside initAdminServices`);
  }

  assert.ok(
    !/\b(?:getFirestore|getAuth|initializeApp)\s*\(/.test(serverSource),
    'server.ts must not initialize Firebase Admin directly',
  );
});

test('Firebase initialization is accessed only through readiness and service guards', () => {
  const callSites = firebaseSource.split('initAdminServices()').length - 1;

  // Definition, isFirebaseReady, and getAdminServices.
  assert.equal(
    callSites,
    3,
    `unexpected number of initAdminServices() references: ${callSites}`,
  );

  const readiness = functionBody(firebaseSource, 'isFirebaseReady');
  assert.ok(readiness.includes('initAdminServices()'));
  assert.ok(readiness.includes('credentialReadiness.isReady()'));

  const services = functionBody(firebaseSource, 'getAdminServices');
  assert.ok(services.includes('initAdminServices()'));
  assert.ok(services.includes('credentialReadiness.isReady()'));
  assert.ok(
    !/adminServicesPromise/.test(services),
    'getAdminServices must not read the initialization cache directly',
  );

  assert.ok(serverSource.includes("app.get('/api/ready'"));
  assert.ok(serverSource.includes('await isFirebaseReady()'));
  assert.ok(serverSource.includes('void isFirebaseReady()'));
});

test('Firebase-backed routes obtain services through guarded accessors', () => {
  assert.ok(
    adminRoutesSource.includes('getAdminServices'),
    'admin routes must use getAdminServices',
  );

  assert.ok(
    !/\b(?:getFirestore|getAuth|initializeApp)\s*\(/.test(adminRoutesSource),
    'admin routes must not initialize Firebase Admin directly',
  );

  const resolvePrincipal = functionBody(firebaseSource, 'resolvePrincipal');
  const inquiryStore = functionBody(firebaseSource, 'getInquiryStore');

  assert.ok(resolvePrincipal.includes('getAdminServices()'));
  assert.ok(inquiryStore.includes('getAdminServices()'));
});
