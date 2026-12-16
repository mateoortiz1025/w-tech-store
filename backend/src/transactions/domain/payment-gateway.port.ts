import { type DomainError } from '../../shared/domain/domain-error';
import { type Result } from '../../shared/domain/result';

export interface CardPaymentDetails {
  readonly number: string;
  readonly cvc: string;
  readonly expMonth: string;
  readonly expYear: string;
  readonly cardHolder: string;
}

export interface ProcessCardPaymentInput {
  readonly reference: string;
  readonly amountInCop: number;
  readonly currency: 'COP';
  readonly customerEmail: string;
  readonly card: CardPaymentDetails;
  readonly installments: number;
}

export type GatewayTransactionStatus = 'APPROVED' | 'DECLINED' | 'ERROR';

export interface ProcessCardPaymentOutput {
  readonly status: GatewayTransactionStatus;
  readonly externalTransactionId?: string;
  readonly statusMessage: string;
}

export abstract class PaymentGatewayPort {
  abstract processCardPayment(
    input: ProcessCardPaymentInput,
  ): Promise<Result<ProcessCardPaymentOutput, DomainError>>;
}
