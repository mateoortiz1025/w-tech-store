import { Controller, Get, Param } from '@nestjs/common';
import { ApiOperation, ApiParam, ApiResponse, ApiTags } from '@nestjs/swagger';
import { match } from '../../shared/domain/result';
import { toHttpException } from '../../shared/infrastructure/http-error.mapper';
import { GetProductByIdUseCase } from '../application/get-product-by-id.use-case';
import { GetProductsUseCase } from '../application/get-products.use-case';
import { type Product } from '../domain/product.entity';
import { ProductResponseDto } from './dto/product-response.dto';

@ApiTags('Products')
@Controller('products')
export class ProductsController {
  constructor(
    private readonly getProductsUseCase: GetProductsUseCase,
    private readonly getProductByIdUseCase: GetProductByIdUseCase,
  ) {}

  @Get()
  @ApiOperation({ summary: 'List all store products and available stock' })
  @ApiResponse({
    status: 200,
    description: 'Products retrieved successfully',
    type: [ProductResponseDto],
  })
  async findAll(): Promise<Product[]> {
    const result = await this.getProductsUseCase.execute();
    return match(result, {
      onOk: (products) => products,
      onErr: (error) => {
        throw toHttpException(error);
      },
    });
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get a single product by ID' })
  @ApiParam({ name: 'id', example: 'prod-keyboard-01' })
  @ApiResponse({
    status: 200,
    description: 'Product found',
    type: ProductResponseDto,
  })
  @ApiResponse({ status: 404, description: 'Product not found' })
  async findById(@Param('id') id: string): Promise<Product> {
    const result = await this.getProductByIdUseCase.execute(id);
    return match(result, {
      onOk: (product) => product,
      onErr: (error) => {
        throw toHttpException(error);
      },
    });
  }
}
