import { Body, Controller, Get, Param, Post } from '@nestjs/common';
import { ApiOperation, ApiParam, ApiResponse, ApiTags } from '@nestjs/swagger';
import { match } from '../../shared/domain/result';
import { toHttpException } from '../../shared/infrastructure/http-error.mapper';
import {
  type CreateTransactionOutput,
  CreateTransactionUseCase,
} from '../application/create-transaction.use-case';
import { GetTransactionByIdUseCase } from '../application/get-transaction-by-id.use-case';
import {
  type PayTransactionOutput,
  PayTransactionUseCase,
} from '../application/pay-transaction.use-case';
import { type Transaction } from '../domain/transaction.entity';
import { CreateTransactionDto } from './dto/create-transaction.dto';
import { PayTransactionDto } from './dto/pay-transaction.dto';
import {
  CheckoutFeesResponseDto,
  CreateTransactionResponseDto,
  PayTransactionResponseDto,
  TransactionResponseDto,
} from './dto/transaction-response.dto';

@ApiTags('Transactions')
@Controller('transactions')
export class TransactionsController {
  constructor(
    private readonly createTransactionUseCase: CreateTransactionUseCase,
    private readonly getTransactionByIdUseCase: GetTransactionByIdUseCase,
    private readonly payTransactionUseCase: PayTransactionUseCase,
  ) {}

  @Post()
  @ApiOperation({
    summary: 'Create a PENDING transaction and delivery for checkout',
  })
  @ApiResponse({
    status: 201,
    description: 'PENDING transaction and delivery created',
    type: CreateTransactionResponseDto,
  })
  @ApiResponse({ status: 404, description: 'Product not found' })
  @ApiResponse({ status: 409, description: 'Insufficient stock available' })
  async create(
    @Body() dto: CreateTransactionDto,
  ): Promise<CreateTransactionOutput> {
    const result = await this.createTransactionUseCase.execute(dto);
    return match(result, {
      onOk: (output) => output,
      onErr: (error) => {
        throw toHttpException(error);
      },
    });
  }

  @Get('fees')
  @ApiOperation({ summary: 'Get configured base fee and delivery fee (COP)' })
  @ApiResponse({
    status: 200,
    description: 'Checkout fees retrieved',
    type: CheckoutFeesResponseDto,
  })
  getFees(): { baseFee: number; deliveryFee: number; currency: 'COP' } {
    return this.createTransactionUseCase.getFees();
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get transaction status and details by ID' })
  @ApiParam({
    name: 'id',
    example: 'tx-550e8400-e29b-41d4-a716-446655440000',
  })
  @ApiResponse({
    status: 200,
    description: 'Transaction found',
    type: TransactionResponseDto,
  })
  @ApiResponse({ status: 404, description: 'Transaction not found' })
  async findById(@Param('id') id: string): Promise<Transaction> {
    const result = await this.getTransactionByIdUseCase.execute(id);
    return match(result, {
      onOk: (transaction) => transaction,
      onErr: (error) => {
        throw toHttpException(error);
      },
    });
  }

  @Post(':id/pay')
  @ApiOperation({
    summary:
      'Process credit card payment via gateway, update transaction, assign delivery and decrement stock',
  })
  @ApiParam({
    name: 'id',
    example: 'tx-550e8400-e29b-41d4-a716-446655440000',
  })
  @ApiResponse({
    status: 201,
    description: 'Payment processed and transaction updated',
    type: PayTransactionResponseDto,
  })
  @ApiResponse({ status: 400, description: 'Invalid credit card number' })
  @ApiResponse({ status: 404, description: 'Transaction not found' })
  @ApiResponse({
    status: 409,
    description: 'Transaction already processed or insufficient stock',
  })
  async pay(
    @Param('id') id: string,
    @Body() dto: PayTransactionDto,
  ): Promise<PayTransactionOutput> {
    const result = await this.payTransactionUseCase.execute({
      transactionId: id,
      card: dto.card,
      installments: dto.installments,
    });
    return match(result, {
      onOk: (output) => output,
      onErr: (error) => {
        throw toHttpException(error);
      },
    });
  }
}
