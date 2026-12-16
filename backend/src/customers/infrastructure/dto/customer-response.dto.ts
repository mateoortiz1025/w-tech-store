import { ApiProperty } from '@nestjs/swagger';

export class CustomerResponseDto {
  @ApiProperty({ example: 'cust-550e8400-e29b-41d4-a716-446655440000' })
  id!: string;

  @ApiProperty({ example: 'Mateo Ortiz' })
  fullName!: string;

  @ApiProperty({ example: 'mateo@example.com' })
  email!: string;

  @ApiProperty({ example: '3001234567' })
  phone!: string;

  @ApiProperty({ example: '2026-12-16T00:00:00.000Z' })
  createdAt!: string;
}
