import { createSlice, type PayloadAction } from '@reduxjs/toolkit';
import {
  type CardBrand,
  type CheckoutFees,
  type CheckoutStep,
  type CustomerForm,
  type Delivery,
  type DeliveryForm,
  type Product,
  type Transaction,
} from '../types/checkout.types';
import {
  clearCheckoutState,
  loadCheckoutState,
  saveCheckoutState,
} from './checkoutStorage';

export interface CheckoutState {
  step: CheckoutStep;
  products: Product[];
  fees: CheckoutFees;
  selectedProduct: Product | null;
  quantity: number;
  customer: CustomerForm;
  delivery: DeliveryForm;
  cardBrand: CardBrand | null;
  cardLastFour: string | null;
  transaction: Transaction | null;
  deliveryResult: Delivery | null;
}

const emptyCustomer: CustomerForm = {
  fullName: '',
  email: '',
  phone: '',
};

const emptyDelivery: DeliveryForm = {
  address: '',
  city: '',
  department: '',
  postalCode: '',
};

const defaultFees: CheckoutFees = {
  baseFee: 3500,
  deliveryFee: 10000,
  currency: 'COP',
};

export function createInitialCheckoutState(): CheckoutState {
  const persisted = loadCheckoutState();
  return {
    step: persisted?.step ?? 'PRODUCT',
    products: [],
    fees: defaultFees,
    selectedProduct: persisted?.selectedProduct ?? null,
    quantity: persisted?.quantity ?? 1,
    customer: persisted?.customer ?? emptyCustomer,
    delivery: persisted?.delivery ?? emptyDelivery,
    cardBrand: persisted?.cardBrand ?? null,
    cardLastFour: persisted?.cardLastFour ?? null,
    transaction: persisted?.transaction ?? null,
    deliveryResult: persisted?.deliveryResult ?? null,
  };
}

function persist(state: CheckoutState): void {
  saveCheckoutState({
    step: state.step,
    selectedProduct: state.selectedProduct,
    quantity: state.quantity,
    customer: state.customer,
    delivery: state.delivery,
    cardBrand: state.cardBrand,
    cardLastFour: state.cardLastFour,
    transaction: state.transaction,
    deliveryResult: state.deliveryResult,
  });
}

const checkoutSlice = createSlice({
  name: 'checkout',
  initialState: createInitialCheckoutState,
  reducers: {
    setProducts(state, action: PayloadAction<Product[]>) {
      state.products = action.payload;
      if (state.selectedProduct) {
        const refreshed = action.payload.find(
          (p) => p.id === state.selectedProduct?.id,
        );
        if (refreshed) {
          state.selectedProduct = refreshed;
          persist(state);
        }
      }
    },
    setFees(state, action: PayloadAction<CheckoutFees>) {
      state.fees = action.payload;
    },
    startCheckout(
      state,
      action: PayloadAction<{ product: Product; quantity: number }>,
    ) {
      state.selectedProduct = action.payload.product;
      state.quantity = action.payload.quantity;
      state.step = 'PAYMENT_MODAL';
      state.transaction = null;
      state.deliveryResult = null;
      persist(state);
    },
    saveCheckoutDetails(
      state,
      action: PayloadAction<{
        customer: CustomerForm;
        delivery: DeliveryForm;
        cardBrand: CardBrand;
        cardLastFour: string;
      }>,
    ) {
      state.customer = action.payload.customer;
      state.delivery = action.payload.delivery;
      state.cardBrand = action.payload.cardBrand;
      state.cardLastFour = action.payload.cardLastFour;
      state.step = 'SUMMARY_BACKDROP';
      persist(state);
    },
    setStep(state, action: PayloadAction<CheckoutStep>) {
      state.step = action.payload;
      persist(state);
    },
    setPaymentOutcome(
      state,
      action: PayloadAction<{
        transaction: Transaction;
        delivery: Delivery | null;
        updatedProduct?: Product;
      }>,
    ) {
      state.transaction = action.payload.transaction;
      state.deliveryResult = action.payload.delivery;
      if (action.payload.updatedProduct) {
        state.selectedProduct = action.payload.updatedProduct;
        state.products = state.products.map((p) =>
          p.id === action.payload.updatedProduct?.id
            ? action.payload.updatedProduct
            : p,
        );
      }
      state.step = 'RESULT';
      persist(state);
    },
    resetCheckout(state) {
      state.step = 'PRODUCT';
      state.quantity = 1;
      state.cardBrand = null;
      state.cardLastFour = null;
      state.transaction = null;
      state.deliveryResult = null;
      clearCheckoutState();
    },
  },
});

export const {
  setProducts,
  setFees,
  startCheckout,
  saveCheckoutDetails,
  setStep,
  setPaymentOutcome,
  resetCheckout,
} = checkoutSlice.actions;

export default checkoutSlice.reducer;
