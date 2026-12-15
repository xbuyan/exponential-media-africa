export type LogLevel = 'info' | 'warn' | 'error';
export type LogFields = Record<string, unknown>;
export type LogSink = (line: string) => void;

const MAX_DEPTH = 6;
const MAX_ARRAY = 30;
const MAX_KEYS = 40;
const MAX_STRING = 500;

const SENSITIVE_KEYS = new Set([
  'password', 'passwd', 'secret', 'token', 'accesstoken',
  'refreshtoken', 'idtoken', 'authorization', 'cookie',
  'setcookie', 'apikey', 'privatekey', 'credential',
  'credentials', 'email', 'phone', 'phonenumber', 'mobile',
  'uid', 'userid', 'username', 'fullname', 'firstname',
  'lastname', 'address', 'ip', 'ipaddress', 'clientip',
  'remoteaddress', 'otp', 'pin', 'passcode', 'providerdata',
  'sessionid', 'verificationid',
]);

const REDACTIONS: Array<[RegExp, string]> = [
  [/Bearer\s+[A-Za-z0-9._~+/=-]+/gi, 'Bearer [redacted]'],
  [/eyJ[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{5,}/g, '[redacted-jwt]'],
  [/ya29\.[A-Za-z0-9._-]{20,}/g, '[redacted-token]'],
  [/AIza[0-9A-Za-z_-]{20,}/g, '[redacted-key]'],
  [/-----BEGIN [A-Z ]*PRIVATE KEY-----[\s\S]*?(?:-----END [A-Z ]*PRIVATE KEY-----|$)/g, '[redacted-private-key]'],
  [/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/gi, '[redacted-email]'],
];

export function redactSecrets(text: string): string {
  return REDACTIONS.reduce(
    (value, [pattern, replacement]) => value.replace(pattern, replacement),
    text,
  );
}

function safeRead(target: object, key: PropertyKey): unknown {
  try {
    return Reflect.get(target, key);
  } catch {
    return undefined;
  }
}

function safeErrorName(error: unknown): string {
  if (typeof error !== 'object' || error === null) return 'NonError';

  const name = safeRead(error, 'name');
  return typeof name === 'string' &&
    /^[A-Za-z][A-Za-z0-9_$]{0,59}$/.test(name)
    ? name
    : 'Error';
}

function normalizeKey(key: string): string {
  return key.toLowerCase().replace(/[^a-z0-9]/g, '');
}

function isSensitiveKey(key: string): boolean {
  const normalized = normalizeKey(key);

  if (SENSITIVE_KEYS.has(normalized)) return true;

  return [
    'password', 'secret', 'token', 'apikey',
    'credential', 'authorization', 'email', 'phone',
  ].some((suffix) => normalized.endsWith(suffix));
}

function safeString(value: string): string {
  const cleaned = redactSecrets(value)
    .replace(/[\u0000-\u001f\u007f-\u009f]/g, ' ')
    .replace(/[\u200e\u200f\u202a-\u202e\u2066-\u2069]/g, '')
    .replace(/\s+/g, ' ')
    .trim();

  return cleaned.length > MAX_STRING
    ? `${cleaned.slice(0, MAX_STRING)}…`
    : cleaned;
}

function sanitize(
  value: unknown,
  depth: number,
  seen: WeakSet<object>,
): unknown {
  if (value === null || value === undefined) return value;
  if (typeof value === 'string') return safeString(value);
  if (typeof value === 'boolean') return value;

  if (typeof value === 'number') {
    return Number.isFinite(value) ? value : '[non-finite-number]';
  }

  if (typeof value === 'bigint') return '[bigint]';
  if (typeof value === 'symbol') return '[symbol]';
  if (typeof value === 'function') return '[function]';
  if (typeof value !== 'object') return '[unsupported]';
  if (depth >= MAX_DEPTH) return '[max-depth]';

  try {
    if (seen.has(value)) return '[circular]';
    seen.add(value);

    if (value instanceof Error) {
      return {
        errorName: safeErrorName(value),
        errorMessage: '[error details redacted]',
      };
    }

    if (Array.isArray(value)) {
      const result: unknown[] = [];
      const length = Math.min(value.length, MAX_ARRAY);

      for (let i = 0; i < length; i++) {
        result.push(sanitize(safeRead(value, i), depth + 1, seen));
      }

      if (value.length > MAX_ARRAY) result.push('[truncated]');
      return result;
    }

    const prototype = Object.getPrototypeOf(value);
    if (prototype !== Object.prototype && prototype !== null) {
      return '[unsupported-object]';
    }

    const result: Record<string, unknown> = {};
    const keys = Object.keys(value).slice(0, MAX_KEYS);

    for (const key of keys) {
      result[key] = isSensitiveKey(key)
        ? '[redacted]'
        : sanitize(safeRead(value, key), depth + 1, seen);
    }

    if (Object.keys(value).length > MAX_KEYS) {
      result._truncated = true;
    }

    return result;
  } catch {
    return '[uninspectable-object]';
  } finally {
    seen.delete(value);
  }
}

export function describeError(
  error: unknown,
  _maxLength = 400,
): { errorName: string; errorMessage: string } {
  return {
    errorName: safeErrorName(error),
    errorMessage: '[error details redacted]',
  };
}

const defaultSink: LogSink = (line) => {
  process.stdout.write(`${line}\n`);
};

export function logEvent(
  level: LogLevel,
  event: string,
  fields: LogFields = {},
  sink: LogSink = defaultSink,
): void {
  let line: string;

  try {
    const safeFields = sanitize(fields, 0, new WeakSet<object>());

    line = JSON.stringify({
      ...(
        safeFields !== null &&
        typeof safeFields === 'object' &&
        !Array.isArray(safeFields)
          ? safeFields
          : {}
      ),
      ts: new Date().toISOString(),
      level,
      event: safeString(event),
    });
  } catch {
    line = JSON.stringify({
      ts: new Date().toISOString(),
      level: 'error',
      event: 'logging.serialization_failed',
    });
  }

  try {
    sink(line);
  } catch {
    // Logging must never interrupt application control flow.
  }
}
