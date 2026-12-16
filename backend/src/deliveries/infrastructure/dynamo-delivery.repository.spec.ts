import { ConditionalCheckFailedException } from '@aws-sdk/client-dynamodb';
import {
  type DynamoDBDocumentClient,
  PutCommand,
  QueryCommand,
  UpdateCommand,
} from '@aws-sdk/lib-dynamodb';
import { ConfigService } from '@nestjs/config';
import { createDomainError } from '../../shared/domain/domain-error';
import { fail, ok } from '../../shared/domain/result';
import { type Delivery } from '../domain/delivery.entity';
import { DynamoDeliveryRepository } from './dynamo-delivery.repository';

describe('DynamoDeliveryRepository', () => {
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

  let sendMock: jest.Mock;
  let repository: DynamoDeliveryRepository;

  beforeEach(() => {
    sendMock = jest.fn();
    const docClient = { send: sendMock } as unknown as DynamoDBDocumentClient;
    const configService = {
      get: jest.fn().mockReturnValue('test-deliveries-table'),
    } as unknown as ConfigService;

    repository = new DynamoDeliveryRepository(docClient, configService);
  });

  it('create puts delivery into DynamoDB', async () => {
    sendMock.mockResolvedValue({});

    expect(await repository.create(sampleDelivery)).toEqual(sampleDelivery);
    expect(sendMock).toHaveBeenCalledWith(expect.any(PutCommand));
  });

  it('findByTransactionId queries TransactionIndex GSI', async () => {
    sendMock.mockResolvedValue({ Items: [sampleDelivery] });

    expect(await repository.findByTransactionId('tx-1')).toEqual(
      sampleDelivery,
    );
    expect(sendMock).toHaveBeenCalledWith(expect.any(QueryCommand));
  });

  it('findByTransactionId returns null when no match', async () => {
    sendMock.mockResolvedValue({ Items: [] });

    expect(await repository.findByTransactionId('tx-missing')).toBeNull();
  });

  it('updateStatus updates delivery status and returns ok', async () => {
    const updated: Delivery = { ...sampleDelivery, status: 'ASSIGNED' };
    sendMock.mockResolvedValue({ Attributes: updated });

    expect(await repository.updateStatus('deliv-1', 'ASSIGNED')).toEqual(
      ok(updated),
    );
    expect(sendMock).toHaveBeenCalledWith(expect.any(UpdateCommand));
  });

  it('updateStatus returns NOT_FOUND on ConditionalCheckFailedException', async () => {
    sendMock.mockRejectedValue(
      new ConditionalCheckFailedException({
        $metadata: {},
        message: 'Not found',
      }),
    );

    expect(await repository.updateStatus('deliv-missing', 'ASSIGNED')).toEqual(
      fail(createDomainError('NOT_FOUND', 'Delivery deliv-missing not found')),
    );
  });

  it('updateStatus rethrows unexpected errors', async () => {
    sendMock.mockRejectedValue(new Error('DynamoDB down'));

    await expect(
      repository.updateStatus('deliv-1', 'ASSIGNED'),
    ).rejects.toThrow('DynamoDB down');
  });
});
