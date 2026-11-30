import test from 'node:test';
import assert from 'node:assert/strict';
import {
  describeBoundaryError,
  reportBoundaryError,
  safeComponentChain,
  safeFrameNames,
} from './safe-error.ts';

const EMAIL = 'private.person@example.test';
const TOKEN = 'secret-token-value';

test('boundary report excludes raw messages, URLs, tokens and personal data', () => {
  const error = Object.assign(
    new Error(`Failure for ${EMAIL} with ${TOKEN}`),
    { code: 'permission-denied' },
  );

  error.stack = [
    `Error: Failure for ${EMAIL} with ${TOKEN}`,
    `    at renderPage (https://example.test/app.js?token=${TOKEN}:1:20)`,
    '    at async loadPage (https://example.test/app.js:2:10)',
  ].join('\n');

  const componentStack = [
    `    at ProfilePage (https://example.test/ProfilePage.tsx?email=${EMAIL}:2:1)`,
    '    at AppErrorBoundary (https://example.test/App.tsx:4:1)',
  ].join('\n');

  const report = describeBoundaryError(error, componentStack);
  const parsed = JSON.parse(report);

  assert.equal(parsed.event, 'app_boundary_error');
  assert.equal(parsed.errorName, 'Error');
  assert.equal(parsed.code, 'permission-denied');
  assert.deepEqual(parsed.frames, ['renderPage', 'loadPage']);
  assert.deepEqual(parsed.components, ['ProfilePage', 'AppErrorBoundary']);

  assert.ok(!report.includes(EMAIL));
  assert.ok(!report.includes(TOKEN));
  assert.ok(!report.includes('https://'));
  assert.ok(!report.includes('Failure for'));
});

test('unexpected error values fail closed', () => {
  for (const value of [null, undefined, EMAIL, 42, { message: EMAIL }]) {
    const report = describeBoundaryError(value, `at ProfilePage (${EMAIL})`);
    assert.doesNotThrow(() => JSON.parse(report));
    assert.ok(!report.includes(EMAIL));
  }
});

test('stack parsers return names only and enforce their limits', () => {
  assert.deepEqual(
    safeComponentChain('at ProfilePage (https://example.test/a.tsx:1:1)\nat div'),
    ['ProfilePage', 'div'],
  );

  assert.deepEqual(
    safeFrameNames('at renderPage (https://example.test/a.js:1:1)\nat async loadPage (x)'),
    ['renderPage', 'loadPage'],
  );

  assert.deepEqual(safeComponentChain(undefined), []);
  assert.deepEqual(safeFrameNames(undefined), []);
});

test('reportBoundaryError passes only a sanitized string to console.error', () => {
  const original = console.error;
  const calls: unknown[][] = [];

  console.error = ((...args: unknown[]) => {
    calls.push(args);
  }) as typeof console.error;

  try {
    reportBoundaryError(
      new Error(`Private information: ${EMAIL} ${TOKEN}`),
      'at ProfilePage (https://example.test/ProfilePage.tsx:1:1)',
    );
  } finally {
    console.error = original;
  }

  assert.equal(calls.length, 1);
  assert.equal(calls[0].length, 2);
  assert.equal(typeof calls[0][1], 'string');

  const serialized = JSON.stringify(calls);
  assert.ok(!serialized.includes(EMAIL));
  assert.ok(!serialized.includes(TOKEN));
  assert.ok(!serialized.includes('https://'));
});
