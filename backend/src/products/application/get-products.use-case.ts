import { Injectable } from '@nestjs/common';
import { type DomainError } from '../../shared/domain/domain-error';
import { ok, type Result } from '../../shared/domain/result';
import { type Product } from '../domain/product.entity';
import { ProductRepositoryPort } from '../domain/product.repository.port';

@Injectable()
export class GetProductsUseCase {
  constructor(private readonly productRepository: ProductRepositoryPort) {}

  async execute(): Promise<Result<Product[], DomainError>> {
    const products = await this.productRepository.findAll();
    return ok(products);
  }
}
