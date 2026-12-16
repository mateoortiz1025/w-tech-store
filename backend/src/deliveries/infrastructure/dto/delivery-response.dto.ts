import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class DeliveryResponseDto {
  @ApiProperty({ example: 'deliv-550e8400-e29b-41d4-a716-446655440000' })
  id!: string;

  @ApiProperty({ example: 'tx-550e8400-e29b-41d4-a716-446655440000' })
  transactionId!: string;

  @ApiProperty({ example: 'cust-550e8400-e29b-41d4-a716-446655440000' })
  customerId!: string;

  @ApiProperty({ example: 'prod-keyboard-01' })
  productId!: string;

  @ApiProperty({ example: 'Calle 100 # 15-20' })
  address!: string;

  @ApiProperty({ example: 'Bogotá' })
  city!: string;

  @ApiProperty({ example: 'Cundinamarca' })
  department!: string;

  @ApiPropertyOptional({ example: '110111' })
  postalCode?: string;

  @ApiProperty({ enum: ['PENDING', 'ASSIGNED', 'SHIPPED'], example: 'ASSIGNED' })
  status!: string;

  @ApiProperty({ example: '2026-12-16T00:00:00.000Z' })
  createdAt!: string;
}
