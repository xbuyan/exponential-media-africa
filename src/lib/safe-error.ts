const SAFE_ERROR_CODE_PATTERN = /^[A-Za-z][A-Za-z0-9_/-]{0,47}$/;
const SAFE_ERROR_NAME_PATTERN = /^[A-Za-z][A-Za-z0-9_]{0,47}$/;
const SENSITIVE_PREFIX_PATTERN = /^(?:AIza|eyJ|sk_|pk_|ghp_|gho_|xox[baprs]-)/i;
const LONG_HEX_PATTERN = /[0-9a-f]{16,}/i;

export const UNKNOWN_ERROR_CODE = 'unknown';
export const UNKNOWN_ERROR_NAME = 'UnknownError';

const KNOWN_COLLECTIONS: ReadonlySet<string> = new Set([
  'site_settings',
  'portfolio_projects',
  'services',
  'articles',
  'testimonials',
  'client_logos',
  'team_members',
  'inquiries',
  'newsletter_subscribers',
  'users',
  'audit_logs',
  'admin_console',
]);

/** Return only an allowlisted collection category, never a document ID. */
export function safeCollectionCategory(path: string | null | undefined): string {
  if (typeof path !== 'string') return 'unknown';
  const collection = path.split('/')[0]?.trim() ?? '';
  return KNOWN_COLLECTIONS.has(collection) ? collection : 'other';
}


function readPropertySafely(target: unknown, key: string): { ok: true; value: unknown } | { ok: false } {
  if (target === null || (typeof target !== 'object' && typeof target !== 'function')) {
    return { ok: false };
  }
  try {
    return { ok: true, value: (target as Record<string, unknown>)[key] };
  } catch {
    return { ok: false };
  }
}

export function safeErrorCode(error: unknown): string {
  const result = readPropertySafely(error, 'code');
  if (!result.ok) {
    return UNKNOWN_ERROR_CODE;
  }

  const raw = result.value;
  if (typeof raw === 'number') {
    return Number.isInteger(raw) && raw >= 0 && raw <= 99999 ? String(raw) : UNKNOWN_ERROR_CODE;
  }

  if (typeof raw !== 'string') {
    return UNKNOWN_ERROR_CODE;
  }

  if (
    !SAFE_ERROR_CODE_PATTERN.test(raw) ||
    raw.includes('..') ||
    SENSITIVE_PREFIX_PATTERN.test(raw) ||
    LONG_HEX_PATTERN.test(raw)
  ) {
    return UNKNOWN_ERROR_CODE;
  }

  return raw;
}

export function safeErrorName(error: unknown): string {
  const result = readPropertySafely(error, 'name');
  if (!result.ok) {
    return UNKNOWN_ERROR_NAME;
  }

  const raw = result.value;
  if (typeof raw !== 'string') {
    return UNKNOWN_ERROR_NAME;
  }

  if (
    !SAFE_ERROR_NAME_PATTERN.test(raw) ||
    SENSITIVE_PREFIX_PATTERN.test(raw) ||
    LONG_HEX_PATTERN.test(raw)
  ) {
    return UNKNOWN_ERROR_NAME;
  }

  return raw;
}

export function safeErrorHttpStatus(error: unknown): number | undefined {
  for (const key of ['status', 'statusCode'] as const) {
    const result = readPropertySafely(error, key);
    if (!result.ok) continue;
    const raw = result.value;
    if (typeof raw === 'number' && Number.isInteger(raw) && raw >= 100 && raw <= 599) {
      return raw;
    }
  }
  return undefined;
}


const SAFE_STACK_IDENTIFIER_PATTERN = /^[A-Za-z_$][A-Za-z0-9_$]{0,59}$/;
const MAX_BOUNDARY_COMPONENTS = 10;
const MAX_BOUNDARY_FRAMES = 6;

function namesFromBoundaryStack(
  stack: unknown,
  pattern: RegExp,
  max: number,
): string[] {
  if (typeof stack !== 'string') return [];

  const names: string[] = [];
  for (const line of stack.split('\n')) {
    const match = pattern.exec(line);
    if (match && SAFE_STACK_IDENTIFIER_PATTERN.test(match[1])) {
      names.push(match[1]);
    }
    if (names.length >= max) break;
  }
  return names;
}

/** Component names only; never returns component file paths or URLs. */
export function safeComponentChain(
  componentStack: string | null | undefined,
): string[] {
  return namesFromBoundaryStack(
    componentStack,
    /^\s*at\s+([^\s(]+)/,
    MAX_BOUNDARY_COMPONENTS,
  );
}

/** Function names only; never returns error messages, paths, or URLs. */
export function safeFrameNames(stack: string | null | undefined): string[] {
  return namesFromBoundaryStack(
    stack,
    /^\s*at\s+(?:async\s+)?([^\s(]+)/,
    MAX_BOUNDARY_FRAMES,
  );
}

/** A structured boundary report that excludes free-form error content. */
export function describeBoundaryError(
  error: unknown,
  componentStack?: string | null,
): string {
  const stackResult = readPropertySafely(error, 'stack');
  const stack = stackResult.ok && typeof stackResult.value === 'string'
    ? stackResult.value
    : undefined;

  return JSON.stringify({
    event: 'app_boundary_error',
    errorName: safeErrorName(error),
    code: safeErrorCode(error),
    frames: safeFrameNames(stack),
    components: safeComponentChain(componentStack),
  });
}

/** Sends one sanitized string to console.error; never passes raw error objects. */
export function reportBoundaryError(
  error: unknown,
  componentStack?: string | null,
): void {
  console.error(
    'Application boundary caught error:',
    describeBoundaryError(error, componentStack),
  );
}
