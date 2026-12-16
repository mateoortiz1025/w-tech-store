import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import {
  IsInt,
  IsNotEmpty,
  IsString,
  Matches,
  Max,
  MaxLength,
  Min,
  MinLength,
  ValidateNested,
} from 'class-validator';

export class CardPaymentInputDto {
  @ApiProperty({ example: '4242424242424242' })
  @IsString()
  @Matches(/^\d{13,19}$/, {
    message: 'Card number must contain between 13 and 19 digits',
  })
  number!: string;

  @ApiProperty({ example: '123' })
  @IsString()
  @Matches(/^\d{3,4}$/, { message: 'CVC must be 3 or 4 digits' })
  cvc!: string;

  @ApiProperty({ example: '12' })
  @IsString()
  @Matches(/^(0[1-9]|1[0-2])$/, {
    message: 'expMonth must be between 01 and 12',
  })
  expMonth!: string;

  @ApiProperty({ example: '28' })
  @IsString()
  @Matches(/^\d{2}$/, { message: 'expYear must be 2 digits (YY)' })
  expYear!: string;

  @ApiProperty({ example: 'MATEO ORTIZ' })
  @IsString()
  @IsNotEmpty()
  @MinLength(3)
  @MaxLength(80)
  cardHolder!: string;
}

export class PayTransactionDto {
  @ApiProperty({ type: CardPaymentInputDto })
  @ValidateNested()
  @Type(() => CardPaymentInputDto)
  card!: CardPaymentInputDto;

  @ApiProperty({ example: 1, minimum: 1, maximum: 36 })
  @IsInt()
  @Min(1)
  @Max(36)
  installments!: number;
}
