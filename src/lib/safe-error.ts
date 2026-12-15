/**
 * Safe error reporting for browser code.
 *
 * Errors can carry personal data (emails and user ids in messages, document
 * paths, auth details). Nothing here copies free-form error text. A report is
 * built only from fields that are checked against a fixed shape, and anything
 * that does not fit becomes a fixed placeholder, so unexpected input cannot
 * leak through.
 */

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

const SAFE_CODE = /^[a-z0-9]+(?:[-_/][a-z0-9]+){0,4}$/i;
const SAFE_IDENTIFIER = /^[A-Za-z_$][A-Za-z0-9_$]{0,59}$/;
const MAX_COMPONENTS = 10;
const MAX_FRAMES = 6;

/** The collection name when it is a known one, never the document id. */
export function safeCollectionCategory(path: string | null | undefined): string {
  if (typeof path !== 'string') return 'unknown';
  const collection = path.split('/')[0]?.trim() ?? '';
  return KNOWN_COLLECTIONS.has(collection) ? collection : 'other';
}

/** A Firebase style error code such as `permission-denied`, otherwise `unknown`. */
export function safeErrorCode(error: unknown): string {
  if (typeof error === 'object' && error !== null) {
    const code = (error as { code?: unknown }).code;
    if (typeof code === 'string' && code.length <= 64 && SAFE_CODE.test(code)) {
      return code.toLowerCase();
    }
  }
  return 'unknown';
}

/** The error class name when it is a plain identifier, otherwise a fixed label. */
export function safeErrorName(error: unknown): string {
  if (error instanceof Error) {
    return SAFE_IDENTIFIER.test(error.name) ? error.name : 'Error';
  }
  return 'NonError';
}

function namesFromStack(stack: unknown, pattern: RegExp, max: number): string[] {
  if (typeof stack !== 'string') return [];
  const names: string[] = [];
  for (const line of stack.split('\n')) {
    const match = pattern.exec(line);
    if (match && SAFE_IDENTIFIER.test(match[1])) names.push(match[1]);
    if (names.length >= max) break;
  }
  return names;
}

/** Component names from a React component stack. File paths and URLs are dropped. */
export function safeComponentChain(componentStack: string | null | undefined): string[] {
  return namesFromStack(componentStack, /^\s*at\s+([^\s(]+)/, MAX_COMPONENTS);
}

/** Function names of the first frames of a V8 style stack. Messages and URLs are dropped. */
export function safeFrameNames(stack: string | null | undefined): string[] {
  return namesFromStack(stack, /^\s*at\s+(?:async\s+)?([^\s(]+)/, MAX_FRAMES);
}

/** One JSON line describing a render error without its message, stack text or URLs. */
export function describeBoundaryError(
  error: unknown,
  componentStack?: string | null
): string {
  return JSON.stringify({
    event: 'app_boundary_error',
    errorName: safeErrorName(error),
    code: safeErrorCode(error),
    frames: safeFrameNames(error instanceof Error ? error.stack : undefined),
    components: safeComponentChain(componentStack),
  });
}

/** Logs a render error as a single safe string, so console wrappers never see raw objects. */
export function reportBoundaryError(error: unknown, componentStack?: string | null): void {
  console.error('Application boundary caught error:', describeBoundaryError(error, componentStack));
}
