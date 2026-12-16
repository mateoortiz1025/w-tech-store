import { Injectable } from '@nestjs/common';
import {
  createDomainError,
  type DomainError,
} from '../../shared/domain/domain-error';
import { fail, ok, type Result } from '../../shared/domain/result';
import { type Product } from '../domain/product.entity';
import { ProductRepositoryPort } from '../domain/product.repository.port';

@Injectable()
export class GetProductByIdUseCase {
  constructor(private readonly productRepository: ProductRepositoryPort) {}

  async execute(id: string): Promise<Result<Product, DomainError>> {
    if (!id.trim()) {
      return fail(createDomainError('VALIDATION_ERROR', 'Product ID is required'));
    }

    const product = await this.productRepository.findById(id);
    if (!product) {
      return fail(createDomainError('NOT_FOUND', `Product ${id} not found`));
    }

    return ok(product);
  }
}
