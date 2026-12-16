import { Injectable } from '@nestjs/common';
import {
  createDomainError,
  type DomainError,
} from '../../shared/domain/domain-error';
import { fail, ok, type Result } from '../../shared/domain/result';
import { type Transaction } from '../domain/transaction.entity';
import { TransactionRepositoryPort } from '../domain/transaction.repository.port';

@Injectable()
export class GetTransactionByIdUseCase {
  constructor(
    private readonly transactionRepository: TransactionRepositoryPort,
  ) {}

  async execute(id: string): Promise<Result<Transaction, DomainError>> {
    if (!id.trim()) {
      return fail(
        createDomainError('VALIDATION_ERROR', 'Transaction ID is required'),
      );
    }

    const transaction = await this.transactionRepository.findById(id);
    if (!transaction) {
      return fail(
        createDomainError('NOT_FOUND', `Transaction ${id} not found`),
      );
    }

    return ok(transaction);
  }
}
