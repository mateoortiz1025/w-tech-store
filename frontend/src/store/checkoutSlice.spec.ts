import reducer, {
  createInitialCheckoutState,
  resetCheckout,
  saveCheckoutDetails,
  setPaymentOutcome,
  setProducts,
  setStep,
  startCheckout,
} from './checkoutSlice';
import { type Product, type Transaction } from '../types/checkout.types';

describe('checkoutSlice', () => {
  const sampleProduct: Product = {
    id: 'prod-1',
    name: 'Teclado Mecánico',
    description: 'Teclado 75%',
    price: 389000,
    stock: 5,
    imageUrl: '/images/products/keyboard.svg',
    createdAt: '2026-12-16T00:00:00.000Z',
  };

  beforeEach(() => {
    window.localStorage.clear();
  });

  it('starts in PRODUCT step by default', () => {
    const state = createInitialCheckoutState();
    expect(state.step).toBe('PRODUCT');
    expect(state.selectedProduct).toBeNull();
  });

  it('transitions to PAYMENT_MODAL on startCheckout and persists to localStorage', () => {
    const initial = createInitialCheckoutState();
    const next = reducer(
      initial,
      startCheckout({ product: sampleProduct, quantity: 2 }),
    );

    expect(next.step).toBe('PAYMENT_MODAL');
    expect(next.selectedProduct).toEqual(sampleProduct);
    expect(next.quantity).toBe(2);

    const hydrated = createInitialCheckoutState();
    expect(hydrated.step).toBe('PAYMENT_MODAL');
    expect(hydrated.quantity).toBe(2);
  });

  it('saves customer, delivery and masked card info and moves to SUMMARY_BACKDROP', () => {
    const started = reducer(
      createInitialCheckoutState(),
      startCheckout({ product: sampleProduct, quantity: 1 }),
    );

    const next = reducer(
      started,
      saveCheckoutDetails({
        customer: {
          fullName: 'Mateo Ortiz',
          email: 'mateo@example.com',
          phone: '3001234567',
        },
        delivery: {
          address: 'Calle 100 # 15-20',
          city: 'Bogotá',
          department: 'Cundinamarca',
          postalCode: '110111',
        },
        cardBrand: 'VISA',
        cardLastFour: '4242',
      }),
    );

    expect(next.step).toBe('SUMMARY_BACKDROP');
    expect(next.cardBrand).toBe('VISA');
    expect(next.cardLastFour).toBe('4242');
  });

  it('updates products and selectedProduct stock via setProducts and setPaymentOutcome', () => {
    let state = reducer(
      createInitialCheckoutState(),
      setProducts([sampleProduct]),
    );
    state = reducer(state, startCheckout({ product: sampleProduct, quantity: 1 }));

    const tx: Transaction = {
      id: 'tx-1',
      reference: 'WTS-1',
      productId: 'prod-1',
      customerId: 'cust-1',
      quantity: 1,
      productAmount: 389000,
      baseFee: 3500,
      deliveryFee: 10000,
      totalAmount: 402500,
      currency: 'COP',
      status: 'APPROVED',
      createdAt: '2026-12-16T00:00:00.000Z',
      updatedAt: '2026-12-16T00:00:00.000Z',
    };

    const updatedProduct = { ...sampleProduct, stock: 4 };
    state = reducer(
      state,
      setPaymentOutcome({ transaction: tx, delivery: null, updatedProduct }),
    );

    expect(state.step).toBe('RESULT');
    expect(state.products[0].stock).toBe(4);
    expect(state.selectedProduct?.stock).toBe(4);
  });

  it('allows changing step and resetting checkout state', () => {
    let state = reducer(
      createInitialCheckoutState(),
      setStep('SUMMARY_BACKDROP'),
    );
    expect(state.step).toBe('SUMMARY_BACKDROP');

    state = reducer(state, resetCheckout());
    expect(state.step).toBe('PRODUCT');
    expect(state.transaction).toBeNull();
  });
});
