import { Controller, Get, Param } from '@nestjs/common';
import { ApiOperation, ApiParam, ApiResponse, ApiTags } from '@nestjs/swagger';
import { match } from '../../shared/domain/result';
import { toHttpException } from '../../shared/infrastructure/http-error.mapper';
import { GetDeliveryByTransactionUseCase } from '../application/get-delivery-by-transaction.use-case';
import { type Delivery } from '../domain/delivery.entity';
import { DeliveryResponseDto } from './dto/delivery-response.dto';

@ApiTags('Deliveries')
@Controller('deliveries')
export class DeliveriesController {
  constructor(
    private readonly getDeliveryByTransactionUseCase: GetDeliveryByTransactionUseCase,
  ) {}

  @Get('transaction/:transactionId')
  @ApiOperation({ summary: 'Get delivery details for a transaction' })
  @ApiParam({
    name: 'transactionId',
    example: 'tx-550e8400-e29b-41d4-a716-446655440000',
  })
  @ApiResponse({
    status: 200,
    description: 'Delivery found',
    type: DeliveryResponseDto,
  })
  @ApiResponse({ status: 404, description: 'Delivery not found' })
  async findByTransaction(
    @Param('transactionId') transactionId: string,
  ): Promise<Delivery> {
    const result =
      await this.getDeliveryByTransactionUseCase.execute(transactionId);
    return match(result, {
      onOk: (delivery) => delivery,
      onErr: (error) => {
        throw toHttpException(error);
      },
    });
  }
}
