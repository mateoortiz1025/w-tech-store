import { ConditionalCheckFailedException } from '@aws-sdk/client-dynamodb';
import {
  type DynamoDBDocumentClient,
  GetCommand,
  PutCommand,
  UpdateCommand,
} from '@aws-sdk/lib-dynamodb';
import { ConfigService } from '@nestjs/config';
import { createDomainError } from '../../shared/domain/domain-error';
import { fail, ok } from '../../shared/domain/result';
import { type Transaction } from '../domain/transaction.entity';
import { DynamoTransactionRepository } from './dynamo-transaction.repository';

describe('DynamoTransactionRepository', () => {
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

  let sendMock: jest.Mock;
  let repository: DynamoTransactionRepository;

  beforeEach(() => {
    sendMock = jest.fn();
    const docClient = { send: sendMock } as unknown as DynamoDBDocumentClient;
    const configService = {
      get: jest.fn().mockReturnValue('test-transactions-table'),
    } as unknown as ConfigService;

    repository = new DynamoTransactionRepository(docClient, configService);
  });

  it('create puts transaction into DynamoDB', async () => {
    sendMock.mockResolvedValue({});

    expect(await repository.create(sampleTransaction)).toEqual(
      sampleTransaction,
    );
    expect(sendMock).toHaveBeenCalledWith(expect.any(PutCommand));
  });

  it('findById gets transaction by id', async () => {
    sendMock.mockResolvedValue({ Item: sampleTransaction });

    expect(await repository.findById('tx-1')).toEqual(sampleTransaction);
    expect(sendMock).toHaveBeenCalledWith(expect.any(GetCommand));
  });

  it('findById returns null when missing', async () => {
    sendMock.mockResolvedValue({});

    expect(await repository.findById('tx-missing')).toBeNull();
  });

  it('updatePaymentResult updates PENDING transaction and returns ok', async () => {
    const updated: Transaction = {
      ...sampleTransaction,
      status: 'APPROVED',
      statusMessage: 'Approved',
      externalTransactionId: 'ext-1',
      cardBrand: 'VISA',
      cardLastFour: '4242',
    };
    sendMock.mockResolvedValue({ Attributes: updated });

    const result = await repository.updatePaymentResult({
      id: 'tx-1',
      status: 'APPROVED',
      statusMessage: 'Approved',
      externalTransactionId: 'ext-1',
      cardBrand: 'VISA',
      cardLastFour: '4242',
      updatedAt: '2026-12-16T00:01:00.000Z',
    });

    expect(result).toEqual(ok(updated));
    expect(sendMock).toHaveBeenCalledWith(expect.any(UpdateCommand));
  });

  it('updatePaymentResult returns CONFLICT on ConditionalCheckFailedException', async () => {
    sendMock.mockRejectedValue(
      new ConditionalCheckFailedException({
        $metadata: {},
        message: 'Condition failed',
      }),
    );

    const result = await repository.updatePaymentResult({
      id: 'tx-1',
      status: 'APPROVED',
      updatedAt: '2026-12-16T00:01:00.000Z',
    });

    expect(result).toEqual(
      fail(
        createDomainError(
          'CONFLICT',
          'Transaction tx-1 not found or already processed',
        ),
      ),
    );
  });

  it('updatePaymentResult rethrows unexpected errors', async () => {
    sendMock.mockRejectedValue(new Error('Network error'));

    await expect(
      repository.updatePaymentResult({
        id: 'tx-1',
        status: 'ERROR',
        updatedAt: '2026-12-16T00:01:00.000Z',
      }),
    ).rejects.toThrow('Network error');
  });
});
