import { type DomainError } from '../../shared/domain/domain-error';
import { type Result } from '../../shared/domain/result';
import {
  type CardBrand,
  type Transaction,
  type TransactionStatus,
} from './transaction.entity';

export interface UpdateTransactionPaymentInput {
  readonly id: string;
  readonly status: TransactionStatus;
  readonly statusMessage?: string;
  readonly externalTransactionId?: string;
  readonly cardBrand?: CardBrand;
  readonly cardLastFour?: string;
  readonly updatedAt: string;
}

export abstract class TransactionRepositoryPort {
  abstract create(transaction: Transaction): Promise<Transaction>;
  abstract findById(id: string): Promise<Transaction | null>;
  abstract updatePaymentResult(
    input: UpdateTransactionPaymentInput,
  ): Promise<Result<Transaction, DomainError>>;
}
