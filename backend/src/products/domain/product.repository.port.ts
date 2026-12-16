import { type DomainError } from '../../shared/domain/domain-error';
import { type Result } from '../../shared/domain/result';
import { type Product } from './product.entity';

export abstract class ProductRepositoryPort {
  abstract findAll(): Promise<Product[]>;
  abstract findById(id: string): Promise<Product | null>;
  abstract decrementStock(
    id: string,
    quantity: number,
  ): Promise<Result<Product, DomainError>>;
}
