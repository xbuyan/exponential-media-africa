
import test from 'node:test';
import assert from 'node:assert/strict';
import type { Request } from 'express';
import {
  createApiCorsMiddleware,
  createSameOriginApiGuard,
} from './server-security.ts';

interface GuardResult {
  nextCalled: boolean;
  statusCode?: number;
  body?: unknown;
}

interface CorsResult {
  nextCalled: boolean;
  statusCode?: number;
  headers: Record<string, string>;
  ended: boolean;
  body?: unknown;
}

function withEnvironment<T>(
  options: {
    appUrl?: string;
    allowedOrigins?: string;
  },
  callback: () => T
): T {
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

  try {
    return callback();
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
}

function runGuard(options: {
  origin?: string;
  host?: string;
  isProduction?: boolean;
  appUrl?: string;
  allowedOrigins?: string;
}): GuardResult {
  return withEnvironment(options, () => {
    const result: GuardResult = { nextCalled: false };

    const req = {
      method: 'POST',
      headers: options.origin ? { origin: options.origin } : {},
      get: (name: string) =>
        name.toLowerCase() === 'host'
          ? options.host || 'api.example.com'
          : undefined,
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

    createSameOriginApiGuard(options.isProduction ?? true)(
      req,
      res as never,
      () => {
        result.nextCalled = true;
      }
    );

    return result;
  });
}

function runCors(options: {
  origin?: string;
  method?: string;
  requestedMethod?: string;
  requestedHeaders?: string;
  host?: string;
  isProduction?: boolean;
  appUrl?: string;
  allowedOrigins?: string;
}): CorsResult {
  return withEnvironment(options, () => {
    const result: CorsResult = {
      nextCalled: false,
      headers: {},
      ended: false,
    };

    const headers: Record<string, string> = {};

    if (options.origin) {
      headers.origin = options.origin;
    }

    if (options.requestedMethod) {
      headers['access-control-request-method'] = options.requestedMethod;
    }

    if (options.requestedHeaders) {
      headers['access-control-request-headers'] = options.requestedHeaders;
    }

    const req = {
      method: options.method ?? 'GET',
      headers,
      get: (name: string) => {
        const normalizedName = name.toLowerCase();

        if (normalizedName === 'host') {
          return options.host || 'api.example.com';
        }

        return headers[normalizedName];
      },
    } as unknown as Request;

    const res = {
      setHeader(name: string, value: string) {
        result.headers[name.toLowerCase()] = value;
        return this;
      },
      header(name: string, value: string) {
        result.headers[name.toLowerCase()] = value;
        return this;
      },
      set(name: string, value: string) {
        result.headers[name.toLowerCase()] = value;
        return this;
      },
      status(code: number) {
        result.statusCode = code;
        return this;
      },
      vary(name: string) {
        result.headers.vary = name;
        return this;
      },
      json(body: unknown) {
        result.body = body;
        return this;
      },
      end() {
        result.ended = true;
        return this;
      },
      send() {
        result.ended = true;
        return this;
      },
    };

    createApiCorsMiddleware(options.isProduction ?? true)(
      req,
      res as never,
      () => {
        result.nextCalled = true;
      }
    );

    return result;
  });
}

// Existing same-origin API guard tests.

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
  assert.deepEqual(result.body, {
    error: 'Cross-origin request rejected.',
  });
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

test('rejects a same-host origin that uses the wrong protocol', () => {
  const result = runGuard({
    origin: 'http://api.example.com',
    host: 'api.example.com',
    appUrl: 'https://api.example.com',
  });

  assert.equal(result.nextCalled, false);
  assert.equal(result.statusCode, 403);
  assert.deepEqual(result.body, {
    error: 'Cross-origin request rejected.',
  });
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
  assert.deepEqual(result.body, {
    error: 'Invalid request origin.',
  });
});

test('rejects an Origin header containing embedded credentials', () => {
  const result = runGuard({
    origin: 'https://user:password@common-ground-roan-nu.vercel.app',
    appUrl: 'https://common-ground-roan-nu.vercel.app',
  });

  assert.equal(result.nextCalled, false);
  assert.equal(result.statusCode, 403);
  assert.deepEqual(result.body, {
    error: 'Invalid request origin.',
  });
});

// CORS middleware tests.

test('allows the TruHost production website through ALLOWED_ORIGINS', () => {
  const result = runCors({
    origin: 'https://marketing.exponentialmedia.africa',
    appUrl: 'https://common-ground-roan-nu.vercel.app',
    allowedOrigins:
      'https://exponential-media-africa.vercel.app, https://marketing.exponentialmedia.africa',
  });

  assert.equal(result.nextCalled, true);
  assert.equal(result.statusCode, undefined);
  assert.equal(
    result.headers['access-control-allow-origin'],
    'https://marketing.exponentialmedia.africa'
  );
  assert.equal(result.headers.vary, 'Origin');
});

test('allows the existing Vercel staging website through APP_URL', () => {
  const result = runCors({
    origin: 'https://common-ground-roan-nu.vercel.app',
    appUrl: 'https://common-ground-roan-nu.vercel.app',
  });

  assert.equal(result.nextCalled, true);
  assert.equal(
    result.headers['access-control-allow-origin'],
    'https://common-ground-roan-nu.vercel.app'
  );
});

test('allows the Vercel sandbox through ALLOWED_ORIGINS', () => {
  const result = runCors({
    origin: 'https://exponential-media-africa.vercel.app',
    appUrl: 'https://common-ground-roan-nu.vercel.app',
    allowedOrigins: 'https://exponential-media-africa.vercel.app',
  });

  assert.equal(result.nextCalled, true);
  assert.equal(
    result.headers['access-control-allow-origin'],
    'https://exponential-media-africa.vercel.app'
  );
});

test('handles an approved inquiry POST preflight request', () => {
  const result = runCors({
    origin: 'https://marketing.exponentialmedia.africa',
    method: 'OPTIONS',
    requestedMethod: 'POST',
    requestedHeaders: 'authorization, content-type, idempotency-key',
    allowedOrigins: 'https://marketing.exponentialmedia.africa',
  });

  assert.equal(result.nextCalled, false);
  assert.equal(result.statusCode, 204);
  assert.equal(result.ended, true);
  assert.equal(
    result.headers['access-control-allow-origin'],
    'https://marketing.exponentialmedia.africa'
  );
  assert.equal(
    result.headers['access-control-allow-methods'],
    'GET, HEAD, POST, PATCH, OPTIONS'
  );
  assert.equal(
    result.headers['access-control-allow-headers'],
    'Authorization, Content-Type, Idempotency-Key'
  );
  assert.equal(result.headers['access-control-max-age'], '600');
  assert.equal(result.headers.vary, 'Origin');
});

test('allows an approved PATCH preflight with Authorization', () => {
  const result = runCors({
    origin: 'https://marketing.exponentialmedia.africa',
    method: 'OPTIONS',
    requestedMethod: 'PATCH',
    requestedHeaders: 'authorization, content-type',
    allowedOrigins: 'https://marketing.exponentialmedia.africa',
  });

  assert.equal(result.nextCalled, false);
  assert.equal(result.statusCode, 204);
  assert.equal(result.headers['access-control-allow-methods'],
    'GET, HEAD, POST, PATCH, OPTIONS');
  assert.equal(result.headers['access-control-allow-headers'],
    'Authorization, Content-Type, Idempotency-Key');
});

test('rejects a same-host CORS origin that uses the wrong protocol', () => {
  const result = runCors({
    origin: 'http://api.example.com',
    host: 'api.example.com',
    appUrl: 'https://api.example.com',
  });

  assert.equal(result.nextCalled, false);
  assert.equal(result.statusCode, 403);
  assert.deepEqual(result.body, {
    error: 'Cross-origin request rejected.',
  });
});

test('rejects an unapproved origin in the CORS middleware', () => {
  const result = runCors({
    origin: 'https://unknown.example.com',
    allowedOrigins: 'https://marketing.exponentialmedia.africa',
  });

  assert.equal(result.nextCalled, false);
  assert.equal(result.statusCode, 403);
});

test('rejects a preflight request using an unsupported method', () => {
  const result = runCors({
    origin: 'https://marketing.exponentialmedia.africa',
    method: 'OPTIONS',
    requestedMethod: 'DELETE',
    allowedOrigins: 'https://marketing.exponentialmedia.africa',
  });

  assert.equal(result.nextCalled, false);
  assert.equal(result.statusCode, 403);
});

test('rejects a preflight request using an unsupported header', () => {
  const result = runCors({
    origin: 'https://marketing.exponentialmedia.africa',
    method: 'OPTIONS',
    requestedMethod: 'POST',
    requestedHeaders: 'content-type, x-unsupported',
    allowedOrigins: 'https://marketing.exponentialmedia.africa',
  });

  assert.equal(result.nextCalled, false);
  assert.equal(result.statusCode, 403);
});

test('rejects a malformed CORS origin', () => {
  const result = runCors({
    origin: 'not-a-valid-origin',
  });

  assert.equal(result.nextCalled, false);
  assert.equal(result.statusCode, 403);
});

test('rejects a CORS origin containing embedded credentials', () => {
  const result = runCors({
    origin: 'https://user:password@marketing.exponentialmedia.africa',
    allowedOrigins: 'https://marketing.exponentialmedia.africa',
  });

  assert.equal(result.nextCalled, false);
  assert.equal(result.statusCode, 403);
  assert.deepEqual(result.body, {
    error: 'Invalid request origin.',
  });
});

test('allows requests without an Origin header through CORS middleware', () => {
  const result = runCors({});

  assert.equal(result.nextCalled, true);
  assert.equal(result.headers['access-control-allow-origin'], undefined);
});

