import { ok } from '../../shared/domain/result';
import { type Product } from '../domain/product.entity';
import { type ProductRepositoryPort } from '../domain/product.repository.port';
import { GetProductsUseCase } from './get-products.use-case';

describe('GetProductsUseCase', () => {
  const sampleProducts: Product[] = [
    {
      id: 'prod-1',
      name: 'Teclado Mecánico Inalámbrico Keychron K2 Pro',
      description: 'Teclado mecánico compacto 75% inalámbrico',
      price: 389000,
      stock: 10,
      imageUrl: '/images/products/keyboard.svg',
      createdAt: '2026-12-15T00:00:00.000Z',
    },
  ];

  it('returns all products wrapped in ok result', async () => {
    const repoMock: jest.Mocked<ProductRepositoryPort> = {
      findAll: jest.fn().mockResolvedValue(sampleProducts),
      findById: jest.fn(),
      decrementStock: jest.fn(),
    };

    const useCase = new GetProductsUseCase(repoMock);
    const result = await useCase.execute();

    expect(result).toEqual(ok(sampleProducts));
    expect(repoMock.findAll).toHaveBeenCalledTimes(1);
  });
});
