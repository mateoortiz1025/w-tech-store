import { getApiBaseUrl } from '../config/env';
import {
  type CheckoutFees,
  type CustomerForm,
  type Delivery,
  type DeliveryForm,
  type Product,
  type Transaction,
} from '../types/checkout.types';

export interface CreateTransactionPayload {
  readonly productId: string;
  readonly quantity: number;
  readonly customer: CustomerForm;
  readonly delivery: {
    readonly address: string;
    readonly city: string;
    readonly department: string;
    readonly postalCode?: string;
  };
}

export interface CreateTransactionResponse {
  readonly transaction: Transaction;
  readonly delivery: Delivery;
}

export interface PayTransactionPayload {
  readonly card: {
    readonly number: string;
    readonly cvc: string;
    readonly expMonth: string;
    readonly expYear: string;
    readonly cardHolder: string;
  };
  readonly installments: number;
}

export interface PayTransactionResponse {
  readonly transaction: Transaction;
  readonly delivery: Delivery | null;
  readonly product: Product;
}

async function parseErrorMessage(
  response: Response,
  fallback: string,
): Promise<string> {
  try {
    const data = (await response.json()) as { message?: string | string[] };
    if (Array.isArray(data.message)) {
      return data.message.join(', ');
    }
    if (typeof data.message === 'string' && data.message.trim()) {
      return data.message;
    }
  } catch {
    // Ignore JSON parse failures
  }
  return fallback;
}

export async function fetchProducts(): Promise<Product[]> {
  const response = await fetch(`${getApiBaseUrl()}/products`);
  if (!response.ok) {
    throw new Error('No pudimos cargar los productos de la tienda.');
  }
  return (await response.json()) as Product[];
}

export async function fetchCheckoutFees(): Promise<CheckoutFees> {
  const response = await fetch(`${getApiBaseUrl()}/transactions/fees`);
  if (!response.ok) {
    throw new Error('No pudimos cargar las tarifas de compra.');
  }
  return (await response.json()) as CheckoutFees;
}

export async function createTransaction(
  payload: CreateTransactionPayload,
): Promise<CreateTransactionResponse> {
  const response = await fetch(`${getApiBaseUrl()}/transactions`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      ...payload,
      delivery: {
        address: payload.delivery.address,
        city: payload.delivery.city,
        department: payload.delivery.department,
        ...(payload.delivery.postalCode
          ? { postalCode: payload.delivery.postalCode }
          : {}),
      },
    }),
  });

  if (!response.ok) {
    throw new Error(
      await parseErrorMessage(response, 'No se pudo iniciar la transacción.'),
    );
  }

  return (await response.json()) as CreateTransactionResponse;
}

export async function payTransaction(
  transactionId: string,
  payload: PayTransactionPayload,
): Promise<PayTransactionResponse> {
  const response = await fetch(
    `${getApiBaseUrl()}/transactions/${encodeURIComponent(transactionId)}/pay`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    },
  );

  if (!response.ok) {
    throw new Error(
      await parseErrorMessage(response, 'No se pudo procesar el pago.'),
    );
  }

  return (await response.json()) as PayTransactionResponse;
}

export type { DeliveryForm };
