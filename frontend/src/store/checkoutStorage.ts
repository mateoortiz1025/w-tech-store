import {
  type CardBrand,
  type CheckoutStep,
  type CustomerForm,
  type Delivery,
  type DeliveryForm,
  type Product,
  type Transaction,
} from '../types/checkout.types';

const STORAGE_KEY = 'w_tech_store_checkout_v1';

export interface PersistedCheckoutState {
  step: CheckoutStep;
  selectedProduct: Product | null;
  quantity: number;
  customer: CustomerForm;
  delivery: DeliveryForm;
  cardBrand: CardBrand | null;
  cardLastFour: string | null;
  transaction: Transaction | null;
  deliveryResult: Delivery | null;
}

export function loadCheckoutState(): PersistedCheckoutState | null {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as PersistedCheckoutState;
  } catch {
    return null;
  }
}

export function saveCheckoutState(state: PersistedCheckoutState): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota or private-mode errors
  }
}

export function clearCheckoutState(): void {
  try {
    window.localStorage.removeItem(STORAGE_KEY);
  } catch {
    // Ignore storage errors
  }
}
