import test from 'node:test';
import assert from 'node:assert/strict';
import type { Request } from 'express';
import { createSameOriginApiGuard } from './server-security.ts';

interface GuardResult {
  nextCalled: boolean;
  statusCode?: number;
  body?: unknown;
}

function runGuard(options: {
  origin?: string;
  host?: string;
  isProduction?: boolean;
  appUrl?: string;
  allowedOrigins?: string;
}): GuardResult {
  const previousAppUrl = process.env.APP_URL;
  const previousAllowedOrigins = process.env.ALLOWED_ORIGINS;

  if (options.appUrl === undefined) {
    delete process.env.APP_URL;
  } else {
    process.env.APP_URL = options.appUrl;
  }

  if (options.allowedOrigins === undefined) {
    delete process.env.ALLOWED_ORIGINS;
  } else {
    process.env.ALLOWED_ORIGINS = options.allowedOrigins;
  }

  const result: GuardResult = { nextCalled: false };

  const req = {
    method: 'POST',
    headers: options.origin ? { origin: options.origin } : {},
    get: (name: string) =>
      name.toLowerCase() === 'host' ? options.host || 'api.example.com' : undefined,
  } as unknown as Request;

  const res = {
    status(code: number) {
      result.statusCode = code;
      return this;
    },
    json(body: unknown) {
      result.body = body;
      return this;
    },
  };

  try {
    createSameOriginApiGuard(options.isProduction ?? true)(
      req,
      res as never,
      () => {
        result.nextCalled = true;
      }
    );
  } finally {
    if (previousAppUrl === undefined) {
      delete process.env.APP_URL;
    } else {
      process.env.APP_URL = previousAppUrl;
    }

    if (previousAllowedOrigins === undefined) {
      delete process.env.ALLOWED_ORIGINS;
    } else {
      process.env.ALLOWED_ORIGINS = previousAllowedOrigins;
    }
  }

  return result;
}

test('allows the existing staging website through APP_URL', () => {
  const result = runGuard({
    origin: 'https://common-ground-roan-nu.vercel.app',
    appUrl: 'https://common-ground-roan-nu.vercel.app',
  });

  assert.equal(result.nextCalled, true);
  assert.equal(result.statusCode, undefined);
});

test('allows the new Vercel sandbox through ALLOWED_ORIGINS', () => {
  const result = runGuard({
    origin: 'https://exponential-media-africa.vercel.app',
    appUrl: 'https://common-ground-roan-nu.vercel.app',
    allowedOrigins: 'https://exponential-media-africa.vercel.app',
  });

  assert.equal(result.nextCalled, true);
  assert.equal(result.statusCode, undefined);
});

test('rejects an unapproved website', () => {
  const result = runGuard({
    origin: 'https://unknown.example.com',
    appUrl: 'https://common-ground-roan-nu.vercel.app',
    allowedOrigins: 'https://exponential-media-africa.vercel.app',
  });

  assert.equal(result.nextCalled, false);
  assert.equal(result.statusCode, 403);
  assert.deepEqual(result.body, { error: 'Cross-origin request rejected.' });
});

test('rejects an origin with the wrong protocol', () => {
  const result = runGuard({
    origin: 'http://exponential-media-africa.vercel.app',
    appUrl: 'https://common-ground-roan-nu.vercel.app',
    allowedOrigins: 'https://exponential-media-africa.vercel.app',
  });

  assert.equal(result.nextCalled, false);
  assert.equal(result.statusCode, 403);
});

test('supports multiple comma-separated allowed origins', () => {
  const result = runGuard({
    origin: 'https://second-approved.example.com',
    appUrl: 'https://common-ground-roan-nu.vercel.app',
    allowedOrigins:
      'https://exponential-media-africa.vercel.app, https://second-approved.example.com',
  });

  assert.equal(result.nextCalled, true);
});

test('allows a matching request host', () => {
  const result = runGuard({
    origin: 'https://api.example.com',
    host: 'api.example.com',
  });

  assert.equal(result.nextCalled, true);
});

test('allows localhost only outside production', () => {
  const developmentResult = runGuard({
    origin: 'http://localhost:3000',
    isProduction: false,
  });

  const productionResult = runGuard({
    origin: 'http://localhost:3000',
    isProduction: true,
  });

  assert.equal(developmentResult.nextCalled, true);
  assert.equal(productionResult.nextCalled, false);
  assert.equal(productionResult.statusCode, 403);
});

test('allows requests without an Origin header', () => {
  const result = runGuard({});

  assert.equal(result.nextCalled, true);
});

test('rejects a malformed Origin header', () => {
  const result = runGuard({
    origin: 'not-a-valid-origin',
  });

  assert.equal(result.nextCalled, false);
  assert.equal(result.statusCode, 403);
  assert.deepEqual(result.body, { error: 'Invalid request origin.' });
});
