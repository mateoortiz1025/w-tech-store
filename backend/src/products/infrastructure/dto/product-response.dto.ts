import { ApiProperty } from '@nestjs/swagger';

export class ProductResponseDto {
  @ApiProperty({ example: 'prod-keyboard-01' })
  id!: string;

  @ApiProperty({ example: 'Teclado Mecánico Inalámbrico Keychron K2 Pro' })
  name!: string;

  @ApiProperty({
    example:
      'Teclado mecánico compacto 75% con switches táctiles intercambiables.',
  })
  description!: string;

  @ApiProperty({ example: 389000, description: 'Price in Colombian Pesos (COP)' })
  price!: number;

  @ApiProperty({ example: 12 })
  stock!: number;

  @ApiProperty({ example: '/images/products/keyboard.svg' })
  imageUrl!: string;

  @ApiProperty({ example: '2026-12-16T00:00:00.000Z' })
  createdAt!: string;
}
