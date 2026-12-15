import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createApiCorsMiddleware, createSameOriginApiGuard } from './server-security.ts';

// Structural guard for the AP-1 readiness protection: every Firebase-backed route must reach Firebase
// through getAdminServices(), which refuses to hand out services while credentials are unusable.
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const rawSource = fs.readFileSync(path.join(ROOT, 'server.ts'), 'utf8');
// Type-only annotations such as `auth: import('firebase-admin/auth').Auth;` never execute, so ignore them.
const source = rawSource
  .split('\n')
  .filter((line) => !/^\s*(auth|db|FieldValue)\s*:\s*(typeof\s+)?import\(/.test(line))
  .join('\n');

function functionBody(name: string): string {
  const start = source.indexOf(`async function ${name}(`);
  assert.notEqual(start, -1, `${name} not found`);
  const open = source.indexOf('{', source.indexOf(')', start));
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

test('Firebase Admin is initialised in exactly one place', () => {
  for (const marker of ["import('firebase-admin/app')", "import('firebase-admin/auth')", "import('firebase-admin/firestore')", 'getFirestore(', 'getAuth(']) {
    assert.equal(source.split(marker).length - 1, 1, `${marker} must appear exactly once in server.ts`);
  }
  const init = functionBody('initAdminServices');
  for (const marker of ["import('firebase-admin/app')", 'getFirestore(', 'getAuth(']) {
    assert.ok(init.includes(marker), `${marker} must live inside initAdminServices`);
  }
});

test('initAdminServices is only called by getAdminServices, the readiness route and boot warm-up', () => {
  const callSites = source.split('initAdminServices()').length - 1;
  // definition is `initAdminServices() {` (counted), plus: getAdminServices, /api/ready, boot warm-up
  assert.equal(callSites, 4, `unexpected number of initAdminServices() references: ${callSites}`);
  assert.ok(functionBody('getAdminServices').includes('credentialReadiness.isReady()'));
});

test('getAdminServices is the only way routes obtain Firebase services', () => {
  assert.ok(functionBody('getAdminServices').includes('initAdminServices()'));
  assert.ok(!/adminServicesPromise/.test(functionBody('getAdminServices')), 'the gate must not read the cache directly');
  const outsideInit = source.replace(functionBody('initAdminServices'), '');
  assert.ok(!/\bgetFirestore\(|\bgetAuth\(/.test(outsideInit), 'Firestore/Auth must not be created outside initAdminServices');
});


type CorsMockResponse = {
  statusCode: number;
  body?: unknown;
  ended: boolean;
  headers: Record<string, string>;
  status(code: number): CorsMockResponse;
  json(body: unknown): CorsMockResponse;
  end(): CorsMockResponse;
  setHeader(name: string, value: string): CorsMockResponse;
  vary(name: string): CorsMockResponse;
};

function makeCorsRequest(options: {
  method: string;
  origin?: string;
  host?: string;
  requestedMethod?: string;
  requestedHeaders?: string;
}) {
  const headers: Record<string, string> = {};
  if (options.origin !== undefined) headers.origin = options.origin;
  if (options.requestedMethod !== undefined) {
    headers['access-control-request-method'] = options.requestedMethod;
  }
  if (options.requestedHeaders !== undefined) {
    headers['access-control-request-headers'] = options.requestedHeaders;
  }

  return {
    method: options.method,
    headers,
    get(name: string) {
      if (name.toLowerCase() === 'host') return options.host || 'ema-api.example.run.app';
      return headers[name.toLowerCase()];
    },
  };
}

function makeCorsResponse(): CorsMockResponse {
  const response: CorsMockResponse = {
    statusCode: 200,
    ended: false,
    headers: {},
    status(code) {
      response.statusCode = code;
      return response;
    },
    json(body) {
      response.body = body;
      response.ended = true;
      return response;
    },
    end() {
      response.ended = true;
      return response;
    },
    setHeader(name, value) {
      response.headers[name.toLowerCase()] = value;
      return response;
    },
    vary(name) {
      response.headers.vary = name;
      return response;
    },
  };
  return response;
}

function withProductionCorsConfig(run: () => void) {
  const names = ['APP_URL', 'ALLOWED_ORIGINS', 'CORS_ALLOWED_ORIGINS'] as const;
  const previous = Object.fromEntries(
    names.map((name) => [name, process.env[name]])
  );

  process.env.APP_URL = 'https://marketing.exponentialmedia.africa';
  process.env.ALLOWED_ORIGINS = '';
  process.env.CORS_ALLOWED_ORIGINS = '';

  try {
    run();
  } finally {
    for (const name of names) {
      const value = previous[name];
      if (value === undefined) delete process.env[name];
      else process.env[name] = value;
    }
  }
}

function invokeCorsMiddleware(
  handler: import('express').RequestHandler,
  request: ReturnType<typeof makeCorsRequest>,
  response: CorsMockResponse
) {
  let continued = false;
  handler(
    request as unknown as import('express').Request,
    response as unknown as import('express').Response,
    () => { continued = true; }
  );
  return continued;
}

test('API CORS accepts the configured production marketing origin for writes', () => {
  withProductionCorsConfig(() => {
    const request = makeCorsRequest({
      method: 'POST',
      origin: 'https://marketing.exponentialmedia.africa',
    });
    const response = makeCorsResponse();

    const corsContinued = invokeCorsMiddleware(
      createApiCorsMiddleware(true), request, response
    );
    assert.equal(corsContinued, true);
    assert.equal(response.headers['access-control-allow-origin'],
      'https://marketing.exponentialmedia.africa');

    const guardContinued = invokeCorsMiddleware(
      createSameOriginApiGuard(true), request, response
    );
    assert.equal(guardContinued, true);
  });
});

test('API CORS rejects an untrusted production origin before the write guard', () => {
  withProductionCorsConfig(() => {
    const request = makeCorsRequest({
      method: 'POST',
      origin: 'https://attacker.example',
    });
    const response = makeCorsResponse();

    const continued = invokeCorsMiddleware(
      createApiCorsMiddleware(true), request, response
    );

    assert.equal(continued, false);
    assert.equal(response.statusCode, 403);
    assert.deepEqual(response.body, { error: 'Cross-origin request rejected.' });
  });
});

test('API CORS accepts approved preflight methods and headers', () => {
  withProductionCorsConfig(() => {
    const request = makeCorsRequest({
      method: 'OPTIONS',
      origin: 'https://marketing.exponentialmedia.africa',
      requestedMethod: 'POST',
      requestedHeaders: 'authorization, content-type',
    });
    const response = makeCorsResponse();

    const continued = invokeCorsMiddleware(
      createApiCorsMiddleware(true), request, response
    );

    assert.equal(continued, false);
    assert.equal(response.statusCode, 204);
    assert.equal(response.headers['access-control-allow-methods'],
      'GET, HEAD, POST, PATCH, OPTIONS');
    assert.equal(response.headers['access-control-allow-headers'],
      'Authorization, Content-Type, Idempotency-Key');
    assert.equal(response.headers['access-control-max-age'], '600');
  });
});

test('API CORS rejects unapproved preflight methods and headers', () => {
  withProductionCorsConfig(() => {
    const methodRequest = makeCorsRequest({
      method: 'OPTIONS',
      origin: 'https://marketing.exponentialmedia.africa',
      requestedMethod: 'DELETE',
    });
    const methodResponse = makeCorsResponse();

    invokeCorsMiddleware(
      createApiCorsMiddleware(true), methodRequest, methodResponse
    );
    assert.equal(methodResponse.statusCode, 405);

    const headerRequest = makeCorsRequest({
      method: 'OPTIONS',
      origin: 'https://marketing.exponentialmedia.africa',
      requestedMethod: 'POST',
      requestedHeaders: 'content-type, x-unapproved-header',
    });
    const headerResponse = makeCorsResponse();

    invokeCorsMiddleware(
      createApiCorsMiddleware(true), headerRequest, headerResponse
    );
    assert.equal(headerResponse.statusCode, 403);
  });
});

test('API CORS preserves requests without an Origin header', () => {
  withProductionCorsConfig(() => {
    const postRequest = makeCorsRequest({ method: 'POST' });
    const postResponse = makeCorsResponse();

    assert.equal(invokeCorsMiddleware(
      createApiCorsMiddleware(true), postRequest, postResponse
    ), true);
    assert.equal(invokeCorsMiddleware(
      createSameOriginApiGuard(true), postRequest, postResponse
    ), true);

    const optionsRequest = makeCorsRequest({ method: 'OPTIONS' });
    const optionsResponse = makeCorsResponse();

    assert.equal(invokeCorsMiddleware(
      createApiCorsMiddleware(true), optionsRequest, optionsResponse
    ), false);
    assert.equal(optionsResponse.statusCode, 204);
  });
});
