export const DELIVERY_STATUS = {
  PENDING: 'PENDING',
  ASSIGNED: 'ASSIGNED',
  SHIPPED: 'SHIPPED',
} as const;

export type DeliveryStatus =
  (typeof DELIVERY_STATUS)[keyof typeof DELIVERY_STATUS];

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
