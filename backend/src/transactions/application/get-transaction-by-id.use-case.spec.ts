import { createDomainError } from '../../shared/domain/domain-error';
import { fail, ok } from '../../shared/domain/result';
import { type Transaction } from '../domain/transaction.entity';
import { type TransactionRepositoryPort } from '../domain/transaction.repository.port';
import { GetTransactionByIdUseCase } from './get-transaction-by-id.use-case';

describe('GetTransactionByIdUseCase', () => {
  const sampleTransaction: Transaction = {
    id: 'tx-1',
    reference: 'WTS-123',
    productId: 'prod-1',
    customerId: 'cust-1',
    quantity: 1,
    productAmount: 389000,
    baseFee: 3500,
    deliveryFee: 10000,
    totalAmount: 402500,
    currency: 'COP',
    status: 'PENDING',
    createdAt: '2026-12-16T00:00:00.000Z',
    updatedAt: '2026-12-16T00:00:00.000Z',
  };

  let repoMock: jest.Mocked<TransactionRepositoryPort>;
  let useCase: GetTransactionByIdUseCase;

  beforeEach(() => {
    repoMock = {
      create: jest.fn(),
      findById: jest.fn(),
      updatePaymentResult: jest.fn(),
    };
    useCase = new GetTransactionByIdUseCase(repoMock);
  });

  it('returns transaction when found', async () => {
    repoMock.findById.mockResolvedValue(sampleTransaction);

    expect(await useCase.execute('tx-1')).toEqual(ok(sampleTransaction));
  });

  it('returns VALIDATION_ERROR when id is blank', async () => {
    expect(await useCase.execute(' ')).toEqual(
      fail(
        createDomainError('VALIDATION_ERROR', 'Transaction ID is required'),
      ),
    );
  });

  it('returns NOT_FOUND when transaction does not exist', async () => {
    repoMock.findById.mockResolvedValue(null);

    expect(await useCase.execute('tx-missing')).toEqual(
      fail(createDomainError('NOT_FOUND', 'Transaction tx-missing not found')),
    );
  });
});
