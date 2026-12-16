import { Injectable } from '@nestjs/common';
import {
  createDomainError,
  type DomainError,
} from '../../shared/domain/domain-error';
import { fail, ok, type Result } from '../../shared/domain/result';
import { type Delivery } from '../domain/delivery.entity';
import { DeliveryRepositoryPort } from '../domain/delivery.repository.port';

@Injectable()
export class GetDeliveryByTransactionUseCase {
  constructor(private readonly deliveryRepository: DeliveryRepositoryPort) {}

  async execute(transactionId: string): Promise<Result<Delivery, DomainError>> {
    if (!transactionId.trim()) {
      return fail(
        createDomainError('VALIDATION_ERROR', 'Transaction ID is required'),
      );
    }

    const delivery =
      await this.deliveryRepository.findByTransactionId(transactionId);
    if (!delivery) {
      return fail(
        createDomainError(
          'NOT_FOUND',
          `Delivery for transaction ${transactionId} not found`,
        ),
      );
    }

    return ok(delivery);
  }
}
