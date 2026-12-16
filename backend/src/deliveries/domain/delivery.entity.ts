export type DeliveryStatus = 'PENDING' | 'ASSIGNED' | 'SHIPPED';

export interface Delivery {
  readonly id: string;
  readonly transactionId: string;
  readonly customerId: string;
  readonly productId: string;
  readonly address: string;
  readonly city: string;
  readonly department: string;
  readonly postalCode?: string;
  readonly status: DeliveryStatus;
  readonly createdAt: string;
}
