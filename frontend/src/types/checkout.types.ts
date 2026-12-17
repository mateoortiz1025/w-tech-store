export type CheckoutStep =
  | 'PRODUCT'
  | 'PAYMENT_MODAL'
  | 'SUMMARY_BACKDROP'
  | 'RESULT';

export type TransactionStatus = 'PENDING' | 'APPROVED' | 'DECLINED' | 'ERROR';

export type CardBrand = 'VISA' | 'MASTERCARD' | 'OTHER';

export interface Product {
  readonly id: string;
  readonly name: string;
  readonly description: string;
  readonly price: number;
  readonly stock: number;
  readonly imageUrl: string;
  readonly createdAt: string;
}

export interface CustomerForm {
  readonly fullName: string;
  readonly email: string;
  readonly phone: string;
}

export interface DeliveryForm {
  readonly address: string;
  readonly city: string;
  readonly department: string;
  readonly postalCode: string;
}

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

export interface CheckoutFees {
  readonly baseFee: number;
  readonly deliveryFee: number;
  readonly currency: 'COP';
}

export interface Delivery {
  readonly id: string;
  readonly transactionId: string;
  readonly customerId: string;
  readonly productId: string;
  readonly address: string;
  readonly city: string;
  readonly department: string;
  readonly postalCode?: string;
  readonly status: 'PENDING' | 'ASSIGNED' | 'SHIPPED';
  readonly createdAt: string;
}
