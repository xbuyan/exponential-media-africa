import { describeError, type LogFields, type LogLevel } from './log.ts';

export type FatalKind = 'unhandledRejection' | 'uncaughtException';

export interface FatalErrorHandlerOptions {
  /** Stop accepting connections and call done() once existing ones have finished. */
  closeServer: (done: () => void) => void;
  log: (level: LogLevel, event: string, fields?: LogFields) => void;
  exit: (code: number) => void;
  /** Hard ceiling on draining before the process exits regardless. */
  drainMs?: number;
}

/**
 * Policy for failures nobody handled: the process state can no longer be trusted, so
 * log, stop taking new work, let in-flight requests finish for a bounded time, and exit
 * non-zero so the hosting platform restarts a clean process. It never resumes serving.
 */
export function createFatalErrorHandler(options: FatalErrorHandlerOptions) {
  const drainMs = options.drainMs ?? 10_000;
  let shuttingDown = false;

  const safeLog = (
    level: LogLevel,
    event: string,
    fields?: LogFields,
  ): void => {
    try {
      options.log(level, event, fields);
    } catch {
      // Logging must never prevent fatal shutdown.
    }
  };

  return function handleFatal(kind: FatalKind, error: unknown): void {
    if (shuttingDown) {
      // A second failure while draining: stop waiting.
      options.exit(1);
      return;
    }

    // Set this before logging: even a failing logger must not prevent shutdown.
    shuttingDown = true;
    safeLog('error', 'process.fatal', { kind, ...describeError(error) });

    let finished = false;
    const finish = () => {
      if (finished) return;
      finished = true;
      clearTimeout(timer);
      options.exit(1);
    };

    // Deliberately not unref'd: if draining stalls, this timer is what guarantees exit(1).
    const timer = setTimeout(() => {
      safeLog('error', 'process.drain_timeout', { drainMs });
      finish();
    }, drainMs);

    try {
      options.closeServer(finish);
    } catch {
      finish();
    }
  };
}

export function installFatalErrorHandlers(
  target: Pick<NodeJS.Process, 'on'>,
  handler: (kind: FatalKind, error: unknown) => void,
): void {
  target.on('unhandledRejection', (reason) => handler('unhandledRejection', reason));
  target.on('uncaughtException', (error) => handler('uncaughtException', error));
}
