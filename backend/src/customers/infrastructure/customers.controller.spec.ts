import { NotFoundException } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { createDomainError } from '../../shared/domain/domain-error';
import { fail, ok } from '../../shared/domain/result';
import { GetCustomerByIdUseCase } from '../application/get-customer-by-id.use-case';
import { UpsertCustomerUseCase } from '../application/upsert-customer.use-case';
import { type Customer } from '../domain/customer.entity';
import { CustomersController } from './customers.controller';

describe('CustomersController', () => {
  const sampleCustomer: Customer = {
    id: 'cust-1',
    fullName: 'Mateo Ortiz',
    email: 'mateo@example.com',
    phone: '3001234567',
    createdAt: '2026-12-16T00:00:00.000Z',
  };

  let controller: CustomersController;
  let upsertUseCase: { execute: jest.Mock };
  let getByIdUseCase: { execute: jest.Mock };

  beforeEach(async () => {
    upsertUseCase = { execute: jest.fn() };
    getByIdUseCase = { execute: jest.fn() };

    const module: TestingModule = await Test.createTestingModule({
      controllers: [CustomersController],
      providers: [
        { provide: UpsertCustomerUseCase, useValue: upsertUseCase },
        { provide: GetCustomerByIdUseCase, useValue: getByIdUseCase },
      ],
    }).compile();

    controller = module.get<CustomersController>(CustomersController);
  });

  it('create returns upserted customer', async () => {
    upsertUseCase.execute.mockResolvedValue(ok(sampleCustomer));

    const result = await controller.create({
      fullName: 'Mateo Ortiz',
      email: 'mateo@example.com',
      phone: '3001234567',
    });

    expect(result).toEqual(sampleCustomer);
  });

  it('findById returns customer when found', async () => {
    getByIdUseCase.execute.mockResolvedValue(ok(sampleCustomer));

    expect(await controller.findById('cust-1')).toEqual(sampleCustomer);
  });

  it('findById throws NotFoundException when missing', async () => {
    getByIdUseCase.execute.mockResolvedValue(
      fail(createDomainError('NOT_FOUND', 'Customer missing not found')),
    );

    await expect(controller.findById('missing')).rejects.toThrow(
      NotFoundException,
    );
  });
});
