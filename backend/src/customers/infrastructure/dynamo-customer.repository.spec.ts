import {
  type DynamoDBDocumentClient,
  GetCommand,
  PutCommand,
  QueryCommand,
} from '@aws-sdk/lib-dynamodb';
import { ConfigService } from '@nestjs/config';
import { type Customer } from '../domain/customer.entity';
import { DynamoCustomerRepository } from './dynamo-customer.repository';

describe('DynamoCustomerRepository', () => {
  const sampleCustomer: Customer = {
    id: 'cust-1',
    fullName: 'Mateo Ortiz',
    email: 'mateo@example.com',
    phone: '3001234567',
    createdAt: '2026-12-16T00:00:00.000Z',
  };

  let sendMock: jest.Mock;
  let repository: DynamoCustomerRepository;

  beforeEach(() => {
    sendMock = jest.fn();
    const docClient = { send: sendMock } as unknown as DynamoDBDocumentClient;
    const configService = {
      get: jest.fn().mockReturnValue('test-customers-table'),
    } as unknown as ConfigService;

    repository = new DynamoCustomerRepository(docClient, configService);
  });

  it('findById gets customer by id', async () => {
    sendMock.mockResolvedValue({ Item: sampleCustomer });

    const customer = await repository.findById('cust-1');

    expect(customer).toEqual(sampleCustomer);
    expect(sendMock).toHaveBeenCalledWith(expect.any(GetCommand));
  });

  it('findById returns null when missing', async () => {
    sendMock.mockResolvedValue({});

    expect(await repository.findById('missing')).toBeNull();
  });

  it('findByEmail queries EmailIndex GSI', async () => {
    sendMock.mockResolvedValue({ Items: [sampleCustomer] });

    const customer = await repository.findByEmail('mateo@example.com');

    expect(customer).toEqual(sampleCustomer);
    expect(sendMock).toHaveBeenCalledWith(expect.any(QueryCommand));
  });

  it('findByEmail returns null when no match', async () => {
    sendMock.mockResolvedValue({ Items: [] });

    expect(await repository.findByEmail('none@example.com')).toBeNull();
  });

  it('create puts customer item into DynamoDB', async () => {
    sendMock.mockResolvedValue({});

    const created = await repository.create(sampleCustomer);

    expect(created).toEqual(sampleCustomer);
    expect(sendMock).toHaveBeenCalledWith(expect.any(PutCommand));
  });
});
