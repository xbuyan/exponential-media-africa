import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  OperationType,
  FirestoreOperationError,
  buildFirestoreErrorInfo,
  handleFirestoreError,
} from './firestore-errors.ts';
import {
  describeBoundaryError,
  reportBoundaryError,
  safeCollectionCategory,
  safeComponentChain,
  safeErrorCode,
} from './safe-error.ts';

// Synthetic values only.
const EMAIL = 'jane.doe@example.test';
const UID = 'uid-Zx81QpLm20Rt';
const TOKEN = 'eyJhbGciOiJSUzI1NiJ9.eyJzdWIiOiJ0ZXN0In0.c2lnbmF0dXJl';
const PROVIDER = 'google.com';

function leaky(): Error & { code: string; customData: unknown } {
  const error = new Error(`Missing permissions for ${EMAIL} (${UID}) with Bearer ${TOKEN}`) as Error & {
    code: string;
    customData: unknown;
  };
  error.code = 'permission-denied';
  error.customData = {
    email: EMAIL,
    uid: UID,
    providerData: [{ providerId: PROVIDER, email: EMAIL }],
    nested: { deeper: { token: TOKEN } },
  };
  (error as { cause?: unknown }).cause = new Error(`cause for ${EMAIL}`);
  return error;
}

function assertNoLeak(text: string) {
  for (const secret of [EMAIL, UID, TOKEN, PROVIDER, 'Bearer', 'jane.doe']) {
    assert.ok(!text.includes(secret), `leaked ${secret} in: ${text}`);
  }
}

function captureConsoleError(run: () => void): unknown[][] {
  const original = console.error;
  const calls: unknown[][] = [];
  console.error = (...args: unknown[]) => {
    calls.push(args);
  };
  try {
    run();
  } finally {
    console.error = original;
  }
  return calls;
}

test('firestore error info exposes no email, user id, provider or token', () => {
  const info = buildFirestoreErrorInfo(leaky(), OperationType.UPDATE, `users/${UID}`);
  assertNoLeak(JSON.stringify(info));
  assert.deepEqual(Object.keys(info).sort(), ['code', 'collection', 'errorName', 'operationType']);
});

test('sensitive data nested inside the error object is never copied', () => {
  const info = buildFirestoreErrorInfo(leaky(), OperationType.LIST, 'admin_console');
  assertNoLeak(JSON.stringify(info));
  const thrown = new FirestoreOperationError(info);
  assertNoLeak(`${thrown.message} ${thrown.stack ?? ''} ${JSON.stringify(thrown)}`);
});

test('document ids, unknown collections and raw messages are not leaked', () => {
  assert.equal(safeCollectionCategory(`users/${UID}`), 'users');
  assert.equal(safeCollectionCategory(`articles/${EMAIL}`), 'articles');
  assert.equal(safeCollectionCategory(`${EMAIL}/doc`), 'other');
  assert.equal(safeCollectionCategory(null), 'unknown');
  const info = buildFirestoreErrorInfo(leaky(), OperationType.GET, `${EMAIL}/${UID}`);
  assert.equal(info.collection, 'other');
  assertNoLeak(JSON.stringify(info));
});

test('error codes that are not code-shaped fall back to unknown', () => {
  assert.equal(safeErrorCode({ code: 'permission-denied' }), 'permission-denied');
  assert.equal(safeErrorCode({ code: 'firestore/unavailable' }), 'firestore/unavailable');
  assert.equal(safeErrorCode({ code: EMAIL }), 'unknown');
  assert.equal(safeErrorCode({ code: TOKEN }), 'unknown');
  assert.equal(safeErrorCode({ code: 'a'.repeat(200) }), 'unknown');
  assert.equal(safeErrorCode({ code: 42 }), 'unknown');
  assert.equal(safeErrorCode(null), 'unknown');
  assert.equal(safeErrorCode(`plain string ${EMAIL}`), 'unknown');
});

test('useful non-sensitive diagnostics remain available', () => {
  const info = buildFirestoreErrorInfo(leaky(), OperationType.UPDATE, 'articles/abc123');
  assert.deepEqual(info, {
    operationType: 'update',
    collection: 'articles',
    code: 'permission-denied',
    errorName: 'Error',
  });
  const thrown = new FirestoreOperationError(info);
  assert.equal(thrown.message, 'Firestore update on articles failed (permission-denied)');
  assert.equal(thrown.name, 'FirestoreOperationError');
});

test('handleFirestoreError logs one safe line, then throws an Error callers can still show', () => {
  let thrown: unknown;
  const calls = captureConsoleError(() => {
    try {
      handleFirestoreError(leaky(), OperationType.LIST, 'admin_console');
    } catch (error) {
      thrown = error;
    }
  });
  assert.ok(thrown instanceof Error);
  assert.ok(thrown instanceof FirestoreOperationError);
  assert.equal(typeof (thrown as Error).message, 'string');
  assert.equal(calls.length, 1);
  assert.equal(calls[0].length, 2);
  assert.equal(typeof calls[0][1], 'string');
  assertNoLeak(JSON.stringify(calls));
  assert.deepEqual(JSON.parse(calls[0][1] as string), (thrown as FirestoreOperationError).info);
});

test('boundary report keeps names for diagnosis and drops messages, paths and urls', () => {
  const error = leaky();
  error.stack = [
    `Error: Missing permissions for ${EMAIL} (${UID})`,
    '    at renderRow (https://example.test/assets/index-abc.js:1:2345?token=' + TOKEN + ')',
    '    at https://example.test/assets/index-abc.js:9:9',
    '    at async loadPage (https://example.test/assets/index-abc.js:3:4)',
  ].join('\n');
  const componentStack = [
    '',
    `    at AdminTable (https://example.test/src/AdminTable.tsx?user=${EMAIL}:12:3)`,
    '    at div',
    '    at AppErrorBoundary (https://example.test/src/App.tsx:40:5)',
  ].join('\n');
  const report = describeBoundaryError(error, componentStack);
  assertNoLeak(report);
  assert.ok(!report.includes('https://'));
  const parsed = JSON.parse(report);
  assert.equal(parsed.event, 'app_boundary_error');
  assert.equal(parsed.errorName, 'Error');
  assert.equal(parsed.code, 'permission-denied');
  assert.deepEqual(parsed.components, ['AdminTable', 'div', 'AppErrorBoundary']);
  assert.deepEqual(parsed.frames, ['renderRow', 'loadPage']);
});

test('unexpected inputs fail closed: non-errors, odd objects and hostile stacks', () => {
  for (const value of [null, undefined, EMAIL, 42, { message: EMAIL }, Object.create(null)]) {
    const report = describeBoundaryError(value, `at ${EMAIL}`);
    assertNoLeak(report);
    assert.doesNotThrow(() => JSON.parse(report));
  }
  const circular: Record<string, unknown> = { email: EMAIL };
  circular.self = circular;
  assert.doesNotThrow(() => describeBoundaryError(circular));
  assert.deepEqual(safeComponentChain(`at ${EMAIL}\nat tok:${TOKEN}`), []);
  assert.deepEqual(safeComponentChain(undefined), []);
  assert.equal(safeComponentChain(Array.from({ length: 50 }, (_, i) => `at C${i}`).join('\n')).length, 10);
});

test('reportBoundaryError writes a single string argument, which the console wrapper in main.tsx can read', () => {
  const calls = captureConsoleError(() => reportBoundaryError(leaky(), '    at Page (x)'));
  assert.equal(calls.length, 1);
  assert.equal(calls[0].length, 2);
  assert.equal(typeof calls[0][1], 'string');
  assertNoLeak(JSON.stringify(calls));
});

test('the application boundary keeps its fallback and no longer logs raw errors', () => {
  const here = path.dirname(fileURLToPath(import.meta.url));
  const app = fs.readFileSync(path.join(here, '..', 'App.tsx'), 'utf8');
  assert.match(app, /getDerivedStateFromError\(\): ErrorBoundaryState \{\s*return \{ hasError: true \};/);
  assert.match(app, /Something went wrong/);
  assert.match(app, /reportBoundaryError\(error, info\.componentStack\)/);
  assert.doesNotMatch(app, /console\.error\([^)]*\berror\b/);
  assert.doesNotMatch(app, /console\.error\([^)]*componentStack/);
  const firestoreErrors = fs.readFileSync(path.join(here, 'firestore-errors.ts'), 'utf8');
  assert.doesNotMatch(firestoreErrors, /from '\.\/firebase/);
  assert.doesNotMatch(firestoreErrors, /currentUser|providerData|\.email/);
});
