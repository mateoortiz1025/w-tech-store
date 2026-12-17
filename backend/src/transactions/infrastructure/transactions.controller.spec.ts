import { ConflictException, NotFoundException } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { type Delivery } from '../../deliveries/domain/delivery.entity';
import { createDomainError } from '../../shared/domain/domain-error';
import { fail, ok } from '../../shared/domain/result';
import { CreateTransactionUseCase } from '../application/create-transaction.use-case';
import { GetTransactionByIdUseCase } from '../application/get-transaction-by-id.use-case';
import { PayTransactionUseCase } from '../application/pay-transaction.use-case';
import { type Transaction } from '../domain/transaction.entity';
import { TransactionsController } from './transactions.controller';

describe('TransactionsController', () => {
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

  const sampleDelivery: Delivery = {
    id: 'deliv-1',
    transactionId: 'tx-1',
    customerId: 'cust-1',
    productId: 'prod-1',
    address: 'Calle 100 # 15-20',
    city: 'Bogotá',
    department: 'Cundinamarca',
    status: 'PENDING',
    createdAt: '2026-12-16T00:00:00.000Z',
  };

  let controller: TransactionsController;
  let createUseCase: { execute: jest.Mock };
  let getByIdUseCase: { execute: jest.Mock };
  let payUseCase: { execute: jest.Mock };

  beforeEach(async () => {
    createUseCase = {
      execute: jest.fn(),
      getFees: jest.fn().mockReturnValue({
        baseFee: 3500,
        deliveryFee: 10000,
        currency: 'COP',
      }),
    };
    getByIdUseCase = { execute: jest.fn() };
    payUseCase = { execute: jest.fn() };

    const module: TestingModule = await Test.createTestingModule({
      controllers: [TransactionsController],
      providers: [
        { provide: CreateTransactionUseCase, useValue: createUseCase },
        { provide: GetTransactionByIdUseCase, useValue: getByIdUseCase },
        { provide: PayTransactionUseCase, useValue: payUseCase },
      ],
    }).compile();

    controller = module.get<TransactionsController>(TransactionsController);
  });

  it('create returns PENDING transaction and delivery', async () => {
    createUseCase.execute.mockResolvedValue(
      ok({ transaction: sampleTransaction, delivery: sampleDelivery }),
    );

    const result = await controller.create({
      productId: 'prod-1',
      quantity: 1,
      customer: {
        fullName: 'Mateo Ortiz',
        email: 'mateo@example.com',
        phone: '3001234567',
      },
      delivery: {
        address: 'Calle 100 # 15-20',
        city: 'Bogotá',
        department: 'Cundinamarca',
      },
    });

    expect(result).toEqual({
      transaction: sampleTransaction,
      delivery: sampleDelivery,
    });
  });

  it('create throws ConflictException when stock is insufficient', async () => {
    createUseCase.execute.mockResolvedValue(
      fail(createDomainError('CONFLICT', 'Insufficient stock available')),
    );

    await expect(
      controller.create({
        productId: 'prod-1',
        quantity: 99,
        customer: {
          fullName: 'Mateo Ortiz',
          email: 'mateo@example.com',
          phone: '3001234567',
        },
        delivery: {
          address: 'Calle 100 # 15-20',
          city: 'Bogotá',
          department: 'Cundinamarca',
        },
      }),
    ).rejects.toThrow(ConflictException);
  });

  it('findById returns transaction when found', async () => {
    getByIdUseCase.execute.mockResolvedValue(ok(sampleTransaction));

    expect(await controller.findById('tx-1')).toEqual(sampleTransaction);
  });

  it('findById throws NotFoundException when missing', async () => {
    getByIdUseCase.execute.mockResolvedValue(
      fail(createDomainError('NOT_FOUND', 'Transaction missing not found')),
    );

    await expect(controller.findById('missing')).rejects.toThrow(
      NotFoundException,
    );
  });
});
