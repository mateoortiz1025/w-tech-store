import { createDomainError } from '../../shared/domain/domain-error';
import { fail, ok } from '../../shared/domain/result';
import { type Delivery } from '../domain/delivery.entity';
import { type DeliveryRepositoryPort } from '../domain/delivery.repository.port';
import { GetDeliveryByTransactionUseCase } from './get-delivery-by-transaction.use-case';

describe('GetDeliveryByTransactionUseCase', () => {
  const sampleDelivery: Delivery = {
    id: 'deliv-1',
    transactionId: 'tx-1',
    customerId: 'cust-1',
    productId: 'prod-1',
    address: 'Calle 100 # 15-20',
    city: 'Bogotá',
    department: 'Cundinamarca',
    postalCode: '110111',
    status: 'PENDING',
    createdAt: '2026-12-16T00:00:00.000Z',
  };

  let repoMock: jest.Mocked<DeliveryRepositoryPort>;
  let useCase: GetDeliveryByTransactionUseCase;

  beforeEach(() => {
    repoMock = {
      create: jest.fn(),
      findByTransactionId: jest.fn(),
      updateStatus: jest.fn(),
    };
    useCase = new GetDeliveryByTransactionUseCase(repoMock);
  });

  it('returns delivery when found', async () => {
    repoMock.findByTransactionId.mockResolvedValue(sampleDelivery);

    expect(await useCase.execute('tx-1')).toEqual(ok(sampleDelivery));
  });

  it('returns VALIDATION_ERROR when transactionId is blank', async () => {
    expect(await useCase.execute('  ')).toEqual(
      fail(
        createDomainError('VALIDATION_ERROR', 'Transaction ID is required'),
      ),
    );
  });

  it('returns NOT_FOUND when delivery does not exist', async () => {
    repoMock.findByTransactionId.mockResolvedValue(null);

    expect(await useCase.execute('tx-missing')).toEqual(
      fail(
        createDomainError(
          'NOT_FOUND',
          'Delivery for transaction tx-missing not found',
        ),
      ),
    );
  });
});
