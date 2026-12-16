import { Module } from '@nestjs/common';
import { GetProductByIdUseCase } from './application/get-product-by-id.use-case';
import { GetProductsUseCase } from './application/get-products.use-case';
import { ProductRepositoryPort } from './domain/product.repository.port';
import { DynamoProductRepository } from './infrastructure/dynamo-product.repository';
import { ProductsController } from './infrastructure/products.controller';

@Module({
  controllers: [ProductsController],
  providers: [
    GetProductsUseCase,
    GetProductByIdUseCase,
    {
      provide: ProductRepositoryPort,
      useClass: DynamoProductRepository,
    },
  ],
  exports: [ProductRepositoryPort],
})
export class ProductsModule {}
