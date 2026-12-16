import { createDomainError } from '../../shared/domain/domain-error';
import { fail, ok } from '../../shared/domain/result';
import { type Product } from '../domain/product.entity';
import { type ProductRepositoryPort } from '../domain/product.repository.port';
import { GetProductByIdUseCase } from './get-product-by-id.use-case';

describe('GetProductByIdUseCase', () => {
  const sampleProduct: Product = {
    id: 'prod-1',
    name: 'Teclado Mecánico Inalámbrico Keychron K2 Pro',
    description: 'Teclado mecánico compacto 75% inalámbrico',
    price: 389000,
    stock: 10,
    imageUrl: '/images/products/keyboard.svg',
    createdAt: '2026-12-15T00:00:00.000Z',
  };

  let repoMock: jest.Mocked<ProductRepositoryPort>;
  let useCase: GetProductByIdUseCase;

  beforeEach(() => {
    repoMock = {
      findAll: jest.fn(),
      findById: jest.fn(),
      decrementStock: jest.fn(),
    };
    useCase = new GetProductByIdUseCase(repoMock);
  });

  it('returns product when found', async () => {
    repoMock.findById.mockResolvedValue(sampleProduct);

    const result = await useCase.execute('prod-1');

    expect(result).toEqual(ok(sampleProduct));
    expect(repoMock.findById).toHaveBeenCalledWith('prod-1');
  });

  it('returns VALIDATION_ERROR when id is blank', async () => {
    const result = await useCase.execute('   ');

    expect(result).toEqual(
      fail(createDomainError('VALIDATION_ERROR', 'Product ID is required')),
    );
    expect(repoMock.findById).not.toHaveBeenCalled();
  });

  it('returns NOT_FOUND when product does not exist', async () => {
    repoMock.findById.mockResolvedValue(null);

    const result = await useCase.execute('prod-missing');

    expect(result).toEqual(
      fail(createDomainError('NOT_FOUND', 'Product prod-missing not found')),
    );
  });
});
