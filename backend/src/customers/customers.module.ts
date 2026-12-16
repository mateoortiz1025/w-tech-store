import { Module } from '@nestjs/common';
import { GetCustomerByIdUseCase } from './application/get-customer-by-id.use-case';
import { UpsertCustomerUseCase } from './application/upsert-customer.use-case';
import { CustomerRepositoryPort } from './domain/customer.repository.port';
import { CustomersController } from './infrastructure/customers.controller';
import { DynamoCustomerRepository } from './infrastructure/dynamo-customer.repository';

@Module({
  controllers: [CustomersController],
  providers: [
    UpsertCustomerUseCase,
    GetCustomerByIdUseCase,
    {
      provide: CustomerRepositoryPort,
      useClass: DynamoCustomerRepository,
    },
  ],
  exports: [CustomerRepositoryPort, UpsertCustomerUseCase],
})
export class CustomersModule {}
