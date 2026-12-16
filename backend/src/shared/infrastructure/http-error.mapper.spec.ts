import {
  BadGatewayException,
  BadRequestException,
  ConflictException,
  NotFoundException,
  UnprocessableEntityException,
} from '@nestjs/common';
import { createDomainError } from '../domain/domain-error';
import { toHttpException } from './http-error.mapper';

describe('toHttpException', () => {
  it.each([
    ['NOT_FOUND', NotFoundException],
    ['VALIDATION_ERROR', BadRequestException],
    ['CONFLICT', ConflictException],
    ['PAYMENT_FAILED', UnprocessableEntityException],
    ['EXTERNAL_SERVICE_ERROR', BadGatewayException],
  ] as const)('maps %s to %p', (code, ExpectedException) => {
    const exception = toHttpException(createDomainError(code, 'Test error'));

    expect(exception).toBeInstanceOf(ExpectedException);
    expect(exception.message).toBe('Test error');
  });
});
