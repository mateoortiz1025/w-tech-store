import { Module } from '@nestjs/common';
import { CustomersModule } from '../customers/customers.module';
import { DeliveriesModule } from '../deliveries/deliveries.module';
import { ProductsModule } from '../products/products.module';
import { CreateTransactionUseCase } from './application/create-transaction.use-case';
import { GetTransactionByIdUseCase } from './application/get-transaction-by-id.use-case';
import { PayTransactionUseCase } from './application/pay-transaction.use-case';
import { PaymentGatewayPort } from './domain/payment-gateway.port';
import { TransactionRepositoryPort } from './domain/transaction.repository.port';
import { DynamoTransactionRepository } from './infrastructure/dynamo-transaction.repository';
import { SandboxPaymentGatewayAdapter } from './infrastructure/sandbox-payment-gateway.adapter';
import { TransactionsController } from './infrastructure/transactions.controller';

@Module({
  imports: [ProductsModule, CustomersModule, DeliveriesModule],
  controllers: [TransactionsController],
  providers: [
    CreateTransactionUseCase,
    GetTransactionByIdUseCase,
    PayTransactionUseCase,
    {
      provide: TransactionRepositoryPort,
      useClass: DynamoTransactionRepository,
    },
    {
      provide: PaymentGatewayPort,
      useClass: SandboxPaymentGatewayAdapter,
    },
  ],
  exports: [TransactionRepositoryPort],
})
export class TransactionsModule {}
