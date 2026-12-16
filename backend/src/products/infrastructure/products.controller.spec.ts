import { NotFoundException } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { createDomainError } from '../../shared/domain/domain-error';
import { fail, ok } from '../../shared/domain/result';
import { GetProductByIdUseCase } from '../application/get-product-by-id.use-case';
import { GetProductsUseCase } from '../application/get-products.use-case';
import { type Product } from '../domain/product.entity';
import { ProductsController } from './products.controller';

describe('ProductsController', () => {
  const sampleProduct: Product = {
    id: 'prod-1',
    name: 'Teclado Mecánico Inalámbrico Keychron K2 Pro',
    description: 'Teclado mecánico compacto 75% inalámbrico',
    price: 389000,
    stock: 10,
    imageUrl: '/images/products/keyboard.svg',
    createdAt: '2026-12-15T00:00:00.000Z',
  };

  let controller: ProductsController;
  let getProductsUseCase: { execute: jest.Mock };
  let getProductByIdUseCase: { execute: jest.Mock };

  beforeEach(async () => {
    getProductsUseCase = { execute: jest.fn() };
    getProductByIdUseCase = { execute: jest.fn() };

    const module: TestingModule = await Test.createTestingModule({
      controllers: [ProductsController],
      providers: [
        { provide: GetProductsUseCase, useValue: getProductsUseCase },
        { provide: GetProductByIdUseCase, useValue: getProductByIdUseCase },
      ],
    }).compile();

    controller = module.get<ProductsController>(ProductsController);
  });

  it('findAll returns product list', async () => {
    getProductsUseCase.execute.mockResolvedValue(ok([sampleProduct]));

    const result = await controller.findAll();

    expect(result).toEqual([sampleProduct]);
  });

  it('findById returns single product', async () => {
    getProductByIdUseCase.execute.mockResolvedValue(ok(sampleProduct));

    const result = await controller.findById('prod-1');

    expect(result).toEqual(sampleProduct);
  });

  it('findById throws NotFoundException when use case fails with NOT_FOUND', async () => {
    getProductByIdUseCase.execute.mockResolvedValue(
      fail(createDomainError('NOT_FOUND', 'Product missing not found')),
    );

    await expect(controller.findById('missing')).rejects.toThrow(
      NotFoundException,
    );
  });
});
