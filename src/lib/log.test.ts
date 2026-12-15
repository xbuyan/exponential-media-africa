import test from 'node:test';
import assert from 'node:assert/strict';
import { describeError, logEvent, redactSecrets } from './log.ts';

// Credential-shaped fixtures are assembled at runtime so no real-looking secret literal exists in the repo.
const fakeApiKey = ['AI', 'za', 'SyA1234567890abcdefghijklmnopqrstuv'].join('');
const fakeOauth = ['ya', '29.', 'a0AfH6SMBxxxxxxxxxxxxxxxxxxxxxxxx'].join('');
const fakeKeyBlock = ['-----BEGIN ', 'PRIVATE KEY-----\nMIIEvQIBADANBgkq\n-----END ', 'PRIVATE KEY-----'].join('');

test('redactSecrets removes bearer tokens, JWTs, Google tokens, API keys and private keys', () => {
  const jwt = 'eyJhbGciOiJSUzI1NiJ9.eyJzdWIiOiIxMjM0NTY3ODkwIn0.c2lnbmF0dXJlMTIz';
  const input = [
    'Authorization: Bearer abc.def-ghi_123',
    `token ${jwt}`,
    `oauth ${fakeOauth}`,
    `key ${fakeApiKey}`,
    fakeKeyBlock,
  ].join('\n');
  const output = redactSecrets(input);
  for (const secret of ['abc.def-ghi_123', jwt, fakeOauth, fakeApiKey, 'MIIEvQIBADANBgkq']) {
    assert.ok(!output.includes(secret), `leaked: ${secret}`);
  }
  assert.match(output, /Bearer \[redacted\]/);
});

test('redactSecrets leaves ordinary text alone', () => {
  assert.equal(redactSecrets('Could not load the default credentials.'), 'Could not load the default credentials.');
});

test('describeError preserves the error name without exposing messages or stacks', () => {
  const error = new Error('request failed with Bearer secret-token-value');
  error.name = 'CredentialsError';

  const described = describeError(error);

  assert.equal(described.errorName, 'CredentialsError');
  assert.equal(described.errorMessage, '[error details redacted]');
  assert.ok(!JSON.stringify(described).includes('secret-token-value'));
  assert.ok(!JSON.stringify(described).includes(error.message));
});

test('describeError handles non-errors without exposing their contents', () => {
  const described = describeError('plain string with Bearer abc123');

  assert.equal(described.errorName, 'NonError');
  assert.equal(described.errorMessage, '[error details redacted]');
  assert.ok(!JSON.stringify(described).includes('abc123'));
});

test('logEvent redacts sensitive fields recursively', () => {
  const lines: string[] = [];

  logEvent('info', 'nested.event', {
    operation: 'create',
    user: {
      email: 'person@example.com',
      userId: 'private-user-id',
      displayName: 'Public Display',
    },
    metadata: {
      accessToken: 'nested-secret-token',
      count: 3,
    },
  }, (line) => lines.push(line));

  assert.equal(lines.length, 1);
  assert.ok(!lines[0].includes('person@example.com'));
  assert.ok(!lines[0].includes('private-user-id'));
  assert.ok(!lines[0].includes('nested-secret-token'));

  const parsed = JSON.parse(lines[0]);
  assert.equal(parsed.user.email, '[redacted]');
  assert.equal(parsed.user.userId, '[redacted]');
  assert.equal(parsed.user.displayName, 'Public Display');
  assert.equal(parsed.metadata.accessToken, '[redacted]');
  assert.equal(parsed.metadata.count, 3);
});

test('logEvent handles circular and hostile objects safely', () => {
  const lines: string[] = [];
  const circular: Record<string, unknown> = {};
  circular.self = circular;

  const hostile = Object.defineProperty({}, 'privateData', {
    enumerable: true,
    get() {
      throw new Error('sensitive getter contents');
    },
  });

  logEvent('warn', 'hostile.event', { circular, hostile }, (line) => lines.push(line));

  assert.equal(lines.length, 1);
  assert.ok(!lines[0].includes('sensitive getter contents'));

  const parsed = JSON.parse(lines[0]);
  assert.equal(parsed.circular.self, '[circular]');
});

test('logEvent does not propagate sink failures', () => {
  assert.doesNotThrow(() => {
    logEvent('error', 'sink.failure', {}, () => {
      throw new Error('sink failure');
    });
  });
});

test('logEvent writes a single JSON line and redacts string fields', () => {
  const lines: string[] = [];
  logEvent('error', 'unit.event', { detail: 'Bearer leaked-token', count: 2 }, (line) => lines.push(line));
  assert.equal(lines.length, 1);
  assert.ok(!lines[0].includes('\n'));
  const parsed = JSON.parse(lines[0]);
  assert.equal(parsed.event, 'unit.event');
  assert.equal(parsed.level, 'error');
  assert.equal(parsed.count, 2);
  assert.ok(!lines[0].includes('leaked-token'));
  assert.ok(!Number.isNaN(Date.parse(parsed.ts)));
});
