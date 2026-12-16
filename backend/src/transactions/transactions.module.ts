import { Module } from '@nestjs/common';
import { CustomersModule } from '../customers/customers.module';
import { DeliveriesModule } from '../deliveries/deliveries.module';
import { ProductsModule } from '../products/products.module';
import { CreateTransactionUseCase } from './application/create-transaction.use-case';
import { GetTransactionByIdUseCase } from './application/get-transaction-by-id.use-case';
import { TransactionRepositoryPort } from './domain/transaction.repository.port';
import { DynamoTransactionRepository } from './infrastructure/dynamo-transaction.repository';
import { TransactionsController } from './infrastructure/transactions.controller';

@Module({
  imports: [ProductsModule, CustomersModule, DeliveriesModule],
  controllers: [TransactionsController],
  providers: [
    CreateTransactionUseCase,
    GetTransactionByIdUseCase,
    {
      provide: TransactionRepositoryPort,
      useClass: DynamoTransactionRepository,
    },
  ],
  exports: [TransactionRepositoryPort],
})
export class TransactionsModule {}
