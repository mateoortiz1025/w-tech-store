import { ConfigService } from '@nestjs/config';
import { type UpsertCustomerUseCase } from '../../customers/application/upsert-customer.use-case';
import { type Customer } from '../../customers/domain/customer.entity';
import { type DeliveryRepositoryPort } from '../../deliveries/domain/delivery.repository.port';
import { type Product } from '../../products/domain/product.entity';
import { type ProductRepositoryPort } from '../../products/domain/product.repository.port';
import { createDomainError } from '../../shared/domain/domain-error';
import { fail, ok } from '../../shared/domain/result';
import { type TransactionRepositoryPort } from '../domain/transaction.repository.port';
import { CreateTransactionUseCase } from './create-transaction.use-case';

describe('CreateTransactionUseCase', () => {
  const sampleProduct: Product = {
    id: 'prod-1',
    name: 'Teclado Mecánico Inalámbrico Keychron K2 Pro',
    description: 'Teclado mecánico compacto',
    price: 389000,
    stock: 5,
    imageUrl: '/images/products/keyboard.svg',
    createdAt: '2026-12-16T00:00:00.000Z',
  };

  const sampleCustomer: Customer = {
    id: 'cust-1',
    fullName: 'Mateo Ortiz',
    email: 'mateo@example.com',
    phone: '3001234567',
    createdAt: '2026-12-16T00:00:00.000Z',
  };

  let productRepo: jest.Mocked<ProductRepositoryPort>;
  let upsertCustomer: { execute: jest.Mock };
  let transactionRepo: jest.Mocked<TransactionRepositoryPort>;
  let deliveryRepo: jest.Mocked<DeliveryRepositoryPort>;
  let useCase: CreateTransactionUseCase;

  beforeEach(() => {
    productRepo = {
      findAll: jest.fn(),
      findById: jest.fn(),
      decrementStock: jest.fn(),
    };
    upsertCustomer = { execute: jest.fn() };
    transactionRepo = {
      create: jest.fn().mockImplementation(async (tx) => tx),
      findById: jest.fn(),
      updatePaymentResult: jest.fn(),
    };
    deliveryRepo = {
      create: jest.fn().mockImplementation(async (d) => d),
      findByTransactionId: jest.fn(),
      updateStatus: jest.fn(),
    };

    const configService = {
      get: jest.fn((key: string) => {
        if (key === 'BASE_FEE') return '3500';
        if (key === 'DELIVERY_FEE') return '10000';
        return undefined;
      }),
    } as unknown as ConfigService;

    useCase = new CreateTransactionUseCase(
      productRepo,
      upsertCustomer as unknown as UpsertCustomerUseCase,
      transactionRepo,
      deliveryRepo,
      configService,
    );
  });

  const baseInput = {
    productId: 'prod-1',
    quantity: 2,
    customer: {
      fullName: 'Mateo Ortiz',
      email: 'mateo@example.com',
      phone: '3001234567',
    },
    delivery: {
      address: 'Calle 100 # 15-20',
      city: 'Bogotá',
      department: 'Cundinamarca',
      postalCode: '110111',
    },
  };

  it('creates PENDING transaction and delivery with server-calculated totals', async () => {
    productRepo.findById.mockResolvedValue(sampleProduct);
    upsertCustomer.execute.mockResolvedValue(ok(sampleCustomer));

    const result = await useCase.execute(baseInput);

    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.value.transaction.status).toBe('PENDING');
      expect(result.value.transaction.productAmount).toBe(778000);
      expect(result.value.transaction.baseFee).toBe(3500);
      expect(result.value.transaction.deliveryFee).toBe(10000);
      expect(result.value.transaction.totalAmount).toBe(791500);
      expect(result.value.transaction.currency).toBe('COP');
      expect(result.value.delivery.status).toBe('PENDING');
      expect(result.value.delivery.transactionId).toBe(
        result.value.transaction.id,
      );
    }
    expect(transactionRepo.create).toHaveBeenCalledTimes(1);
    expect(deliveryRepo.create).toHaveBeenCalledTimes(1);
  });

  it('returns VALIDATION_ERROR when quantity is less than 1', async () => {
    const result = await useCase.execute({ ...baseInput, quantity: 0 });

    expect(result).toEqual(
      fail(createDomainError('VALIDATION_ERROR', 'Quantity must be at least 1')),
    );
  });

  it('returns NOT_FOUND when product does not exist', async () => {
    productRepo.findById.mockResolvedValue(null);

    const result = await useCase.execute(baseInput);

    expect(result).toEqual(
      fail(createDomainError('NOT_FOUND', 'Product prod-1 not found')),
    );
  });

  it('returns CONFLICT when product stock is insufficient', async () => {
    productRepo.findById.mockResolvedValue({ ...sampleProduct, stock: 1 });

    const result = await useCase.execute(baseInput);

    expect(result).toEqual(
      fail(createDomainError('CONFLICT', 'Insufficient stock available')),
    );
  });
});
