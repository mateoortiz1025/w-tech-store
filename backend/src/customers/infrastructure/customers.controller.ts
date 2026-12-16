import { Body, Controller, Get, Param, Post } from '@nestjs/common';
import { ApiOperation, ApiParam, ApiResponse, ApiTags } from '@nestjs/swagger';
import { match } from '../../shared/domain/result';
import { toHttpException } from '../../shared/infrastructure/http-error.mapper';
import { GetCustomerByIdUseCase } from '../application/get-customer-by-id.use-case';
import { UpsertCustomerUseCase } from '../application/upsert-customer.use-case';
import { type Customer } from '../domain/customer.entity';
import { CreateCustomerDto } from './dto/create-customer.dto';
import { CustomerResponseDto } from './dto/customer-response.dto';

@ApiTags('Customers')
@Controller('customers')
export class CustomersController {
  constructor(
    private readonly upsertCustomerUseCase: UpsertCustomerUseCase,
    private readonly getCustomerByIdUseCase: GetCustomerByIdUseCase,
  ) {}

  @Post()
  @ApiOperation({ summary: 'Create a customer or return existing by email' })
  @ApiResponse({
    status: 201,
    description: 'Customer created or retrieved',
    type: CustomerResponseDto,
  })
  async create(@Body() dto: CreateCustomerDto): Promise<Customer> {
    const result = await this.upsertCustomerUseCase.execute(dto);
    return match(result, {
      onOk: (customer) => customer,
      onErr: (error) => {
        throw toHttpException(error);
      },
    });
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get a customer by ID' })
  @ApiParam({ name: 'id', example: 'cust-550e8400-e29b-41d4-a716-446655440000' })
  @ApiResponse({
    status: 200,
    description: 'Customer found',
    type: CustomerResponseDto,
  })
  @ApiResponse({ status: 404, description: 'Customer not found' })
  async findById(@Param('id') id: string): Promise<Customer> {
    const result = await this.getCustomerByIdUseCase.execute(id);
    return match(result, {
      onOk: (customer) => customer,
      onErr: (error) => {
        throw toHttpException(error);
      },
    });
  }
}
