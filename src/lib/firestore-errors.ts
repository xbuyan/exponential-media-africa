import { safeCollectionCategory, safeErrorCode, safeErrorName } from './safe-error.ts';

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

/** Safe diagnostic context only: no user, auth, document id or raw message. */
export interface FirestoreErrorInfo {
  operationType: OperationType;
  collection: string;
  code: string;
  errorName: string;
}

export class FirestoreOperationError extends Error {
  readonly info: FirestoreErrorInfo;

  constructor(info: FirestoreErrorInfo) {
    super(`Firestore ${info.operationType} on ${info.collection} failed (${info.code})`);
    this.name = 'FirestoreOperationError';
    this.info = info;
  }
}

export function buildFirestoreErrorInfo(
  error: unknown,
  operationType: OperationType,
  path: string | null
): FirestoreErrorInfo {
  return {
    operationType,
    collection: safeCollectionCategory(path),
    code: safeErrorCode(error),
    errorName: safeErrorName(error),
  };
}

export function handleFirestoreError(
  error: unknown,
  operationType: OperationType,
  path: string | null
): never {
  const info = buildFirestoreErrorInfo(error, operationType, path);
  console.error('Firestore Error:', JSON.stringify(info));
  throw new FirestoreOperationError(info);
}
