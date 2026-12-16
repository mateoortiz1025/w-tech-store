import {
  BadGatewayException,
  BadRequestException,
  ConflictException,
  HttpException,
  NotFoundException,
  UnprocessableEntityException,
} from '@nestjs/common';
import { DomainError, DomainErrorCode } from '../domain/domain-error';

const ERROR_HTTP_MAP: Record<
  DomainErrorCode,
  new (message: string) => HttpException
> = {
  NOT_FOUND: NotFoundException,
  VALIDATION_ERROR: BadRequestException,
  CONFLICT: ConflictException,
  PAYMENT_FAILED: UnprocessableEntityException,
  EXTERNAL_SERVICE_ERROR: BadGatewayException,
};

/**
 * Maps pure domain errors to NestJS HTTP exceptions at the controller boundary.
 */
export function toHttpException(error: DomainError): HttpException {
  const ExceptionClass = ERROR_HTTP_MAP[error.code];
  return new ExceptionClass(error.message);
}
