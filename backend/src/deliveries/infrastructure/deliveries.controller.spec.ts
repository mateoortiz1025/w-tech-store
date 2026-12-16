import { NotFoundException } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { createDomainError } from '../../shared/domain/domain-error';
import { fail, ok } from '../../shared/domain/result';
import { GetDeliveryByTransactionUseCase } from '../application/get-delivery-by-transaction.use-case';
import { type Delivery } from '../domain/delivery.entity';
import { DeliveriesController } from './deliveries.controller';

describe('DeliveriesController', () => {
  const sampleDelivery: Delivery = {
    id: 'deliv-1',
    transactionId: 'tx-1',
    customerId: 'cust-1',
    productId: 'prod-1',
    address: 'Calle 100 # 15-20',
    city: 'Bogotá',
    department: 'Cundinamarca',
    status: 'ASSIGNED',
    createdAt: '2026-12-16T00:00:00.000Z',
  };

  let controller: DeliveriesController;
  let getByTxUseCase: { execute: jest.Mock };

  beforeEach(async () => {
    getByTxUseCase = { execute: jest.fn() };

    const module: TestingModule = await Test.createTestingModule({
      controllers: [DeliveriesController],
      providers: [
        { provide: GetDeliveryByTransactionUseCase, useValue: getByTxUseCase },
      ],
    }).compile();

    controller = module.get<DeliveriesController>(DeliveriesController);
  });

  it('findByTransaction returns delivery when found', async () => {
    getByTxUseCase.execute.mockResolvedValue(ok(sampleDelivery));

    expect(await controller.findByTransaction('tx-1')).toEqual(sampleDelivery);
  });

  it('findByTransaction throws NotFoundException when missing', async () => {
    getByTxUseCase.execute.mockResolvedValue(
      fail(
        createDomainError(
          'NOT_FOUND',
          'Delivery for transaction tx-missing not found',
        ),
      ),
    );

    await expect(controller.findByTransaction('tx-missing')).rejects.toThrow(
      NotFoundException,
    );
  });
});
