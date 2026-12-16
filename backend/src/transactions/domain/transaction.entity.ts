export const TRANSACTION_STATUS = {
  PENDING: 'PENDING',
  APPROVED: 'APPROVED',
  DECLINED: 'DECLINED',
  ERROR: 'ERROR',
} as const;

export type TransactionStatus =
  (typeof TRANSACTION_STATUS)[keyof typeof TRANSACTION_STATUS];

export type CardBrand = 'VISA' | 'MASTERCARD' | 'OTHER';

export interface Transaction {
  readonly id: string;
  readonly reference: string;
  readonly productId: string;
  readonly customerId: string;
  readonly quantity: number;
  readonly productAmount: number;
  readonly baseFee: number;
  readonly deliveryFee: number;
  readonly totalAmount: number;
  readonly currency: 'COP';
  readonly status: TransactionStatus;
  readonly statusMessage?: string;
  readonly externalTransactionId?: string;
  readonly cardBrand?: CardBrand;
  readonly cardLastFour?: string;
  readonly createdAt: string;
  readonly updatedAt: string;
}
