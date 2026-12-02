import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import type { Request, RequestHandler } from 'express';
import { describeError, logEvent } from '../lib/log.ts';
import { createReadinessGate } from '../lib/runtime-readiness.ts';
import {
  AuthorizationError,
  resolveVerifiedPrincipal,
  roleAllows,
  type AppRole,
  type VerifiedPrincipal,
} from '../lib/admin-auth.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const projectRoot = process.cwd();

const firebaseConfig = JSON.parse(
  fs.readFileSync(path.join(projectRoot, 'firebase-applet-config.json'), 'utf8')
) as { projectId: string; firestoreDatabaseId: string };

export const firebaseProjectId =
  process.env.FIREBASE_PROJECT_ID?.trim() || firebaseConfig.projectId;
export const firestoreDatabaseId =
  process.env.FIREBASE_FIRESTORE_DATABASE_ID?.trim() || firebaseConfig.firestoreDatabaseId;
export const isProduction = process.env.NODE_ENV === 'production';

const EMULATOR_PROJECT_ID = 'demo-exponential-local';
const EMULATOR_DATABASE_ID = '(default)';
const EMULATOR_AUTH_HOST = '127.0.0.1:9099';
const EMULATOR_FIRESTORE_HOST = '127.0.0.1:8080';

export const emulatorMode =
  process.env.FIREBASE_EMULATOR_MODE === 'true' ||
  Boolean(process.env.FIREBASE_AUTH_EMULATOR_HOST) ||
  Boolean(process.env.FIRESTORE_EMULATOR_HOST) ||
  process.env.VITE_FIREBASE_USE_EMULATORS === 'true';

export function assertEmulatorIsolation(): void {
  if (!emulatorMode) return;
  const expectedEnv: Array<[string, string | undefined, string]> = [
    ['FIREBASE_PROJECT_ID', process.env.FIREBASE_PROJECT_ID?.trim(), EMULATOR_PROJECT_ID],
    ['FIREBASE_FIRESTORE_DATABASE_ID', process.env.FIREBASE_FIRESTORE_DATABASE_ID?.trim(), EMULATOR_DATABASE_ID],
    ['FIREBASE_AUTH_EMULATOR_HOST', process.env.FIREBASE_AUTH_EMULATOR_HOST, EMULATOR_AUTH_HOST],
    ['FIRESTORE_EMULATOR_HOST', process.env.FIRESTORE_EMULATOR_HOST, EMULATOR_FIRESTORE_HOST],
    ['GCLOUD_PROJECT', process.env.GCLOUD_PROJECT, EMULATOR_PROJECT_ID],
    ['VITE_FIREBASE_USE_EMULATORS', process.env.VITE_FIREBASE_USE_EMULATORS, 'true'],
    ['VITE_FIREBASE_PROJECT_ID', process.env.VITE_FIREBASE_PROJECT_ID, EMULATOR_PROJECT_ID],
    ['VITE_FIREBASE_DATABASE_ID', process.env.VITE_FIREBASE_DATABASE_ID, EMULATOR_DATABASE_ID],
    ['VITE_FIREBASE_AUTH_EMULATOR_URL', process.env.VITE_FIREBASE_AUTH_EMULATOR_URL, `http://${EMULATOR_AUTH_HOST}`],
    ['VITE_FIREBASE_FIRESTORE_EMULATOR_HOST', process.env.VITE_FIREBASE_FIRESTORE_EMULATOR_HOST, '127.0.0.1'],
    ['VITE_FIREBASE_FIRESTORE_EMULATOR_PORT', process.env.VITE_FIREBASE_FIRESTORE_EMULATOR_PORT, '8080'],
  ];
  const problems = expectedEnv
    .filter(([, actual, expected]) => actual !== expected)
    .map(([name, actual, expected]) => `${name} must be "${expected}" but was "${actual ?? '(unset)'}"`);
  if (firebaseProjectId !== EMULATOR_PROJECT_ID) {
    problems.push(`resolved project ID must be "${EMULATOR_PROJECT_ID}" but was "${firebaseProjectId}"`);
  }
  if (firestoreDatabaseId !== EMULATOR_DATABASE_ID) {
    problems.push(`resolved Firestore database ID must be "${EMULATOR_DATABASE_ID}" but was "${firestoreDatabaseId}"`);
  }
  if (problems.length > 0) {
    throw new Error(`Refusing to start in emulator mode with unsafe Firebase configuration:\n- ${problems.join('\n- ')}`);
  }
  console.log(
    `[emulator] project=${firebaseProjectId} database=${firestoreDatabaseId} ` +
      `auth=${process.env.FIREBASE_AUTH_EMULATOR_HOST} firestore=${process.env.FIRESTORE_EMULATOR_HOST} ` +
      `viteProject=${process.env.VITE_FIREBASE_PROJECT_ID} viteDatabase=${process.env.VITE_FIREBASE_DATABASE_ID} ` +
      `viteEmulators=${process.env.VITE_FIREBASE_USE_EMULATORS}`
  );
}

type AuthenticatedRequest = Request & { verifiedPrincipal: VerifiedPrincipal };

type AdminServices = {
  auth: import('firebase-admin/auth').Auth;
  db: import('firebase-admin/firestore').Firestore;
  FieldValue: typeof import('firebase-admin/firestore').FieldValue;
};

let adminServicesPromise: Promise<AdminServices | null> | null = null;
let adminCredential: { getAccessToken(): Promise<unknown> } | null = null;

const ADMIN_INIT_RETRY_MS = 15_000;
let adminInitFailedAt = 0;

const credentialReadiness = createReadinessGate({
  probe: async () => {
    if (!adminCredential) throw new Error('Admin credential is not initialized.');
    await adminCredential.getAccessToken();
  },
  onTransition: (ready, detail) =>
    logEvent(ready ? 'info' : 'error', ready ? 'credentials.ready' : 'credentials.unavailable', detail),
});

async function initAdminServices(): Promise<AdminServices | null> {
  if (!adminServicesPromise) {
    if (adminInitFailedAt && Date.now() - adminInitFailedAt < ADMIN_INIT_RETRY_MS) {
      return null;
    }

    adminServicesPromise = (async () => {
      try {
        const [{ applicationDefault, getApps, initializeApp }, { getAuth }, { FieldValue, getFirestore }] =
          await Promise.all([
            import('firebase-admin/app'),
            import('firebase-admin/auth'),
            import('firebase-admin/firestore'),
          ]);

        const app =
          getApps()[0] ||
          initializeApp(
            emulatorMode
              ? { projectId: firebaseProjectId }
              : { credential: applicationDefault(), projectId: firebaseProjectId }
          );

        adminCredential = app.options.credential ?? null;
        adminInitFailedAt = 0;

        return {
          auth: getAuth(app),
          db: getFirestore(app, firestoreDatabaseId),
          FieldValue,
        };
      } catch (error) {
        logEvent('error', 'admin.init_failed', { ...describeError(error) });
        adminInitFailedAt = Date.now();
        adminServicesPromise = null;
        return null;
      }
    })();
  }

  return adminServicesPromise;
}

/** Readiness check used by /api/ready and the startup warm-up. */
export async function isFirebaseReady(): Promise<boolean> {
  if (emulatorMode) return true;
  const services = await initAdminServices();
  if (!services) return credentialReadiness.isReady();
  return credentialReadiness.isReady();
}

export async function getAdminServices(): Promise<AdminServices | null> {
  const services = await initAdminServices();
  if (!services) {
    if (!emulatorMode) await credentialReadiness.isReady();
    return null;
  }
  if (!emulatorMode && !(await credentialReadiness.isReady())) return null;
  return services;
}

export async function resolvePrincipal(req: Request): Promise<VerifiedPrincipal> {
  const authorization = req.get('authorization') || '';
  const match = /^Bearer ([^\s]+)$/i.exec(authorization);
  if (!match) throw new AuthorizationError('Missing bearer token.', 401);
  const services = await getAdminServices();
  if (!services) throw new AuthorizationError('Admin services are unavailable.', 503);
  return resolveVerifiedPrincipal(
    services.auth,
    async (uid) => {
      const snapshot = await services.db.collection('users').doc(uid).get();
      return snapshot.exists ? snapshot.data() : null;
    },
    match[1]
  );
}

export function requireRole(...allowedRoles: AppRole[]): RequestHandler {
  return async (req, res, next) => {
    try {
      const principal = await resolvePrincipal(req);
      if (!roleAllows(principal.role, allowedRoles)) {
        return res.status(403).json({ error: 'You are not authorized to perform this operation.' });
      }
      (req as AuthenticatedRequest).verifiedPrincipal = principal;
      return next();
    } catch (error) {
      const status = error instanceof AuthorizationError ? error.status : 503;
      return res.status(status === 401 || status === 403 ? status : 503).json({
        error:
          status === 401
            ? 'A valid, active sign-in is required.'
            : status === 403
              ? 'Account permissions could not be verified.'
              : 'Authorization is temporarily unavailable.',
      });
    }
  };
}

export function getPrincipal(req: Request): VerifiedPrincipal {
  return (req as AuthenticatedRequest).verifiedPrincipal;
}

export function isActiveAdminRecord(data: Record<string, unknown>): boolean {
  return data.active === true && (data.role === 'admin' || data.role === 'ADMIN');
}

export async function getInquiryStore() {
  const services = await getAdminServices();
  return services ? { db: services.db, FieldValue: services.FieldValue } : null;
}
