import { type Customer } from '../../customers/domain/customer.entity';
import { type CustomerRepositoryPort } from '../../customers/domain/customer.repository.port';
import {
  DELIVERY_STATUS,
  type Delivery,
} from '../../deliveries/domain/delivery.entity';
import { type DeliveryRepositoryPort } from '../../deliveries/domain/delivery.repository.port';
import { type Product } from '../../products/domain/product.entity';
import { type ProductRepositoryPort } from '../../products/domain/product.repository.port';
import { createDomainError } from '../../shared/domain/domain-error';
import { fail, ok } from '../../shared/domain/result';
import { type PaymentGatewayPort } from '../domain/payment-gateway.port';
import {
  TRANSACTION_STATUS,
  type Transaction,
} from '../domain/transaction.entity';
import { type TransactionRepositoryPort } from '../domain/transaction.repository.port';
import { PayTransactionUseCase } from './pay-transaction.use-case';

describe('PayTransactionUseCase', () => {
  const pendingTx: Transaction = {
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
    status: TRANSACTION_STATUS.PENDING,
    createdAt: '2026-12-16T00:00:00.000Z',
    updatedAt: '2026-12-16T00:00:00.000Z',
  };

  const sampleCustomer: Customer = {
    id: 'cust-1',
    fullName: 'Mateo Ortiz',
    email: 'mateo@example.com',
    phone: '3001234567',
    createdAt: '2026-12-16T00:00:00.000Z',
  };

  const sampleProduct: Product = {
    id: 'prod-1',
    name: 'Teclado Mecánico Inalámbrico Keychron K2 Pro',
    description: 'Teclado mecánico compacto',
    price: 389000,
    stock: 5,
    imageUrl: '/images/products/keyboard.svg',
    createdAt: '2026-12-16T00:00:00.000Z',
  };

  const sampleDelivery: Delivery = {
    id: 'deliv-1',
    transactionId: 'tx-1',
    customerId: 'cust-1',
    productId: 'prod-1',
    address: 'Calle 100 # 15-20',
    city: 'Bogotá',
    department: 'Cundinamarca',
    status: DELIVERY_STATUS.PENDING,
    createdAt: '2026-12-16T00:00:00.000Z',
  };

  const validCard = {
    number: '4242424242424242',
    cvc: '123',
    expMonth: '12',
    expYear: '28',
    cardHolder: 'MATEO ORTIZ',
  };

  let transactionRepo: jest.Mocked<TransactionRepositoryPort>;
  let customerRepo: jest.Mocked<CustomerRepositoryPort>;
  let productRepo: jest.Mocked<ProductRepositoryPort>;
  let deliveryRepo: jest.Mocked<DeliveryRepositoryPort>;
  let paymentGateway: jest.Mocked<PaymentGatewayPort>;
  let useCase: PayTransactionUseCase;

  beforeEach(() => {
    transactionRepo = {
      create: jest.fn(),
      findById: jest.fn(),
      updatePaymentResult: jest.fn(),
    };
    customerRepo = {
      findById: jest.fn(),
      findByEmail: jest.fn(),
      create: jest.fn(),
    };
    productRepo = {
      findAll: jest.fn(),
      findById: jest.fn(),
      decrementStock: jest.fn(),
    };
    deliveryRepo = {
      create: jest.fn(),
      findByTransactionId: jest.fn(),
      updateStatus: jest.fn(),
    };
    paymentGateway = {
      processCardPayment: jest.fn(),
    };

    useCase = new PayTransactionUseCase(
      transactionRepo,
      customerRepo,
      productRepo,
      deliveryRepo,
      paymentGateway,
    );
  });

  it('processes APPROVED payment, decrements stock and assigns delivery', async () => {
    const approvedTx: Transaction = {
      ...pendingTx,
      status: TRANSACTION_STATUS.APPROVED,
      statusMessage: 'Transaction approved',
      externalTransactionId: 'ext-123',
      cardBrand: 'VISA',
      cardLastFour: '4242',
    };
    const updatedProduct: Product = { ...sampleProduct, stock: 4 };
    const assignedDelivery: Delivery = {
      ...sampleDelivery,
      status: DELIVERY_STATUS.ASSIGNED,
    };

    transactionRepo.findById.mockResolvedValue(pendingTx);
    customerRepo.findById.mockResolvedValue(sampleCustomer);
    productRepo.findById.mockResolvedValue(sampleProduct);
    deliveryRepo.findByTransactionId.mockResolvedValue(sampleDelivery);
    paymentGateway.processCardPayment.mockResolvedValue(
      ok({
        status: 'APPROVED',
        externalTransactionId: 'ext-123',
        statusMessage: 'Transaction approved',
      }),
    );
    transactionRepo.updatePaymentResult.mockResolvedValue(ok(approvedTx));
    productRepo.decrementStock.mockResolvedValue(ok(updatedProduct));
    deliveryRepo.updateStatus.mockResolvedValue(ok(assignedDelivery));

    const result = await useCase.execute({
      transactionId: 'tx-1',
      card: validCard,
      installments: 1,
    });

    expect(result).toEqual(
      ok({
        transaction: approvedTx,
        delivery: assignedDelivery,
        product: updatedProduct,
      }),
    );
    expect(productRepo.decrementStock).toHaveBeenCalledWith('prod-1', 1);
    expect(deliveryRepo.updateStatus).toHaveBeenCalledWith(
      'deliv-1',
      DELIVERY_STATUS.ASSIGNED,
    );
  });

  it('records DECLINED payment without decrementing stock or assigning delivery', async () => {
    const declinedTx: Transaction = {
      ...pendingTx,
      status: TRANSACTION_STATUS.DECLINED,
      statusMessage: 'Insufficient funds',
      externalTransactionId: 'ext-124',
      cardBrand: 'VISA',
      cardLastFour: '4242',
    };

    transactionRepo.findById.mockResolvedValue(pendingTx);
    customerRepo.findById.mockResolvedValue(sampleCustomer);
    productRepo.findById.mockResolvedValue(sampleProduct);
    deliveryRepo.findByTransactionId.mockResolvedValue(sampleDelivery);
    paymentGateway.processCardPayment.mockResolvedValue(
      ok({
        status: 'DECLINED',
        externalTransactionId: 'ext-124',
        statusMessage: 'Insufficient funds',
      }),
    );
    transactionRepo.updatePaymentResult.mockResolvedValue(ok(declinedTx));

    const result = await useCase.execute({
      transactionId: 'tx-1',
      card: validCard,
      installments: 1,
    });

    expect(result).toEqual(
      ok({
        transaction: declinedTx,
        delivery: sampleDelivery,
        product: sampleProduct,
      }),
    );
    expect(productRepo.decrementStock).not.toHaveBeenCalled();
    expect(deliveryRepo.updateStatus).not.toHaveBeenCalled();
  });

  it('returns VALIDATION_ERROR on invalid Luhn card number', async () => {
    const result = await useCase.execute({
      transactionId: 'tx-1',
      card: { ...validCard, number: '4242424242424243' },
      installments: 1,
    });

    expect(result).toEqual(
      fail(
        createDomainError('VALIDATION_ERROR', 'Invalid credit card number'),
      ),
    );
  });

  it('returns NOT_FOUND when transaction does not exist', async () => {
    transactionRepo.findById.mockResolvedValue(null);

    const result = await useCase.execute({
      transactionId: 'tx-missing',
      card: validCard,
      installments: 1,
    });

    expect(result).toEqual(
      fail(createDomainError('NOT_FOUND', 'Transaction tx-missing not found')),
    );
  });

  it('returns CONFLICT when transaction is already processed', async () => {
    transactionRepo.findById.mockResolvedValue({
      ...pendingTx,
      status: TRANSACTION_STATUS.APPROVED,
    });

    const result = await useCase.execute({
      transactionId: 'tx-1',
      card: validCard,
      installments: 1,
    });

    expect(result).toEqual(
      fail(
        createDomainError('CONFLICT', 'Transaction tx-1 is already APPROVED'),
      ),
    );
  });

  it('returns CONFLICT when stock is insufficient before charging', async () => {
    transactionRepo.findById.mockResolvedValue(pendingTx);
    customerRepo.findById.mockResolvedValue(sampleCustomer);
    productRepo.findById.mockResolvedValue({ ...sampleProduct, stock: 0 });
    deliveryRepo.findByTransactionId.mockResolvedValue(sampleDelivery);

    const result = await useCase.execute({
      transactionId: 'tx-1',
      card: validCard,
      installments: 1,
    });

    expect(result).toEqual(
      fail(createDomainError('CONFLICT', 'Insufficient stock available')),
    );
    expect(paymentGateway.processCardPayment).not.toHaveBeenCalled();
  });
});
