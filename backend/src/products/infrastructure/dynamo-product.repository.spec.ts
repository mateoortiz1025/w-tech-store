import { ConditionalCheckFailedException } from '@aws-sdk/client-dynamodb';
import {
  type DynamoDBDocumentClient,
  GetCommand,
  ScanCommand,
  UpdateCommand,
} from '@aws-sdk/lib-dynamodb';
import { ConfigService } from '@nestjs/config';
import { createDomainError } from '../../shared/domain/domain-error';
import { fail, ok } from '../../shared/domain/result';
import { type Product } from '../domain/product.entity';
import { DynamoProductRepository } from './dynamo-product.repository';

describe('DynamoProductRepository', () => {
  const sampleProduct: Product = {
    id: 'prod-1',
    name: 'Teclado Mecánico Inalámbrico Keychron K2 Pro',
    description: 'Teclado mecánico compacto 75% inalámbrico',
    price: 389000,
    stock: 5,
    imageUrl: '/images/products/keyboard.svg',
    createdAt: '2026-12-15T00:00:00.000Z',
  };

  let sendMock: jest.Mock;
  let repository: DynamoProductRepository;

  beforeEach(() => {
    sendMock = jest.fn();
    const docClient = { send: sendMock } as unknown as DynamoDBDocumentClient;
    const configService = {
      get: jest.fn().mockReturnValue('test-products-table'),
    } as unknown as ConfigService;

    repository = new DynamoProductRepository(docClient, configService);
  });

  it('findAll scans the products table and returns items', async () => {
    sendMock.mockResolvedValue({ Items: [sampleProduct] });

    const products = await repository.findAll();

    expect(products).toEqual([sampleProduct]);
    expect(sendMock).toHaveBeenCalledWith(expect.any(ScanCommand));
  });

  it('findAll returns empty array when Items is undefined', async () => {
    sendMock.mockResolvedValue({});

    const products = await repository.findAll();

    expect(products).toEqual([]);
  });

  it('findById gets item by key', async () => {
    sendMock.mockResolvedValue({ Item: sampleProduct });

    const product = await repository.findById('prod-1');

    expect(product).toEqual(sampleProduct);
    expect(sendMock).toHaveBeenCalledWith(expect.any(GetCommand));
  });

  it('findById returns null when item does not exist', async () => {
    sendMock.mockResolvedValue({});

    const product = await repository.findById('missing');

    expect(product).toBeNull();
  });

  it('decrementStock updates stock atomically and returns ok', async () => {
    const updated = { ...sampleProduct, stock: 4 };
    sendMock.mockResolvedValue({ Attributes: updated });

    const result = await repository.decrementStock('prod-1', 1);

    expect(result).toEqual(ok(updated));
    expect(sendMock).toHaveBeenCalledWith(expect.any(UpdateCommand));
  });

  it('decrementStock returns CONFLICT on ConditionalCheckFailedException', async () => {
    sendMock.mockRejectedValue(
      new ConditionalCheckFailedException({
        $metadata: {},
        message: 'Conditional check failed',
      }),
    );

    const result = await repository.decrementStock('prod-1', 99);

    expect(result).toEqual(
      fail(
        createDomainError('CONFLICT', 'Insufficient stock or product not found'),
      ),
    );
  });

  it('decrementStock rethrows unexpected errors', async () => {
    sendMock.mockRejectedValue(new Error('Network timeout'));

    await expect(repository.decrementStock('prod-1', 1)).rejects.toThrow(
      'Network timeout',
    );
  });
});
