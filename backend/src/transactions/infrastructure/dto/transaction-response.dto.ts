import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { DeliveryResponseDto } from '../../../deliveries/infrastructure/dto/delivery-response.dto';
import { ProductResponseDto } from '../../../products/infrastructure/dto/product-response.dto';

export class TransactionResponseDto {
  @ApiProperty({ example: 'tx-550e8400-e29b-41d4-a716-446655440000' })
  id!: string;

  @ApiProperty({ example: 'WTS-1734370000000-A1B2C3D4' })
  reference!: string;

  @ApiProperty({ example: 'prod-keyboard-01' })
  productId!: string;

  @ApiProperty({ example: 'cust-550e8400-e29b-41d4-a716-446655440000' })
  customerId!: string;

  @ApiProperty({ example: 1 })
  quantity!: number;

  @ApiProperty({ example: 389000 })
  productAmount!: number;

  @ApiProperty({ example: 3500 })
  baseFee!: number;

  @ApiProperty({ example: 10000 })
  deliveryFee!: number;

  @ApiProperty({ example: 402500 })
  totalAmount!: number;

  @ApiProperty({ example: 'COP' })
  currency!: string;

  @ApiProperty({
    enum: ['PENDING', 'APPROVED', 'DECLINED', 'ERROR'],
    example: 'PENDING',
  })
  status!: string;

  @ApiPropertyOptional({ example: 'Transaction approved' })
  statusMessage?: string;

  @ApiPropertyOptional({ example: '123456-1734370000-99999' })
  externalTransactionId?: string;

  @ApiPropertyOptional({ enum: ['VISA', 'MASTERCARD', 'OTHER'], example: 'VISA' })
  cardBrand?: string;

  @ApiPropertyOptional({ example: '4242' })
  cardLastFour?: string;

  @ApiProperty({ example: '2026-12-16T00:00:00.000Z' })
  createdAt!: string;

  @ApiProperty({ example: '2026-12-16T00:00:00.000Z' })
  updatedAt!: string;
}

export class CreateTransactionResponseDto {
  @ApiProperty({ type: TransactionResponseDto })
  transaction!: TransactionResponseDto;

  @ApiProperty({ type: DeliveryResponseDto })
  delivery!: DeliveryResponseDto;
}

export class PayTransactionResponseDto {
  @ApiProperty({ type: TransactionResponseDto })
  transaction!: TransactionResponseDto;

  @ApiPropertyOptional({ type: DeliveryResponseDto, nullable: true })
  delivery!: DeliveryResponseDto | null;

  @ApiProperty({ type: ProductResponseDto })
  product!: ProductResponseDto;
}

export class CheckoutFeesResponseDto {
  @ApiProperty({ example: 3500 })
  baseFee!: number;

  @ApiProperty({ example: 10000 })
  deliveryFee!: number;

  @ApiProperty({ example: 'COP' })
  currency!: string;
}
