import { Module } from '@nestjs/common';
import { GetDeliveryByTransactionUseCase } from './application/get-delivery-by-transaction.use-case';
import { DeliveryRepositoryPort } from './domain/delivery.repository.port';
import { DeliveriesController } from './infrastructure/deliveries.controller';
import { DynamoDeliveryRepository } from './infrastructure/dynamo-delivery.repository';

@Module({
  controllers: [DeliveriesController],
  providers: [
    GetDeliveryByTransactionUseCase,
    {
      provide: DeliveryRepositoryPort,
      useClass: DynamoDeliveryRepository,
    },
  ],
  exports: [DeliveryRepositoryPort],
})
export class DeliveriesModule {}
