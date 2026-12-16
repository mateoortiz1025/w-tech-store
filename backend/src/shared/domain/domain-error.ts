export type DomainErrorCode =
  | 'NOT_FOUND'
  | 'VALIDATION_ERROR'
  | 'CONFLICT'
  | 'PAYMENT_FAILED'
  | 'EXTERNAL_SERVICE_ERROR';

export interface DomainError {
  readonly code: DomainErrorCode;
  readonly message: string;
}

export const createDomainError = (
  code: DomainErrorCode,
  message: string,
): DomainError => ({
  code,
  message,
});
