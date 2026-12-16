import { type DomainError } from '../../shared/domain/domain-error';
import { type Result } from '../../shared/domain/result';
import { type Delivery, type DeliveryStatus } from './delivery.entity';

export abstract class DeliveryRepositoryPort {
  abstract create(delivery: Delivery): Promise<Delivery>;
  abstract findByTransactionId(transactionId: string): Promise<Delivery | null>;
  abstract updateStatus(
    id: string,
    status: DeliveryStatus,
  ): Promise<Result<Delivery, DomainError>>;
}
