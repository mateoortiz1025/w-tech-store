import { ShoppingBag } from 'lucide-react';
import { useState } from 'react';
import {
  type CardSensitivePayload,
  PaymentModal,
} from './components/PaymentModal';
import { ProductCatalog } from './components/ProductCatalog';
import { SummaryBackdrop } from './components/SummaryBackdrop';
import {
  resetCheckout,
  saveCheckoutDetails,
  setStep,
} from './store/checkoutSlice';
import { useAppDispatch, useAppSelector } from './store/hooks';

export function App() {
  const dispatch = useAppDispatch();
  const {
    step,
    selectedProduct,
    quantity,
    customer,
    delivery,
    cardBrand,
    cardLastFour,
  } = useAppSelector((state) => state.checkout);

  const [cardPayload, setCardPayload] = useState<CardSensitivePayload | null>(
    null,
  );

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <header className="sticky top-0 z-10 border-b border-slate-200 bg-white/95 backdrop-blur">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-3.5">
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-slate-900 text-white">
              <ShoppingBag className="h-4 w-4" />
            </div>
            <span className="text-lg font-bold tracking-tight text-slate-900">
              W Tech Store
            </span>
          </div>
          <span className="text-xs font-medium text-slate-500">
            Envíos a toda Colombia
          </span>
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-4 py-6">
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-slate-900">
            Catálogo de Tecnología
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Selecciona un producto y paga rápido con tu tarjeta de crédito.
          </p>
        </div>

        <ProductCatalog />

        {step === 'PAYMENT_MODAL' && selectedProduct && (
          <PaymentModal
            product={selectedProduct}
            quantity={quantity}
            initialCustomer={customer}
            initialDelivery={delivery}
            onClose={() => {
              setCardPayload(null);
              dispatch(resetCheckout());
            }}
            onSubmit={(data) => {
              setCardPayload(data.cardPayload);
              dispatch(
                saveCheckoutDetails({
                  customer: data.customer,
                  delivery: data.delivery,
                  cardBrand: data.cardBrand,
                  cardLastFour: data.cardLastFour,
                }),
              );
            }}
          />
        )}

        {step === 'SUMMARY_BACKDROP' && selectedProduct && (
          <SummaryBackdrop
            product={selectedProduct}
            quantity={quantity}
            customer={customer}
            delivery={delivery}
            cardBrand={cardBrand}
            cardLastFour={cardLastFour}
            hasCardInMemory={cardPayload !== null}
            onEdit={() => dispatch(setStep('PAYMENT_MODAL'))}
            onConfirmPay={() => {
              // Connected to backend payment API in Step 4.4
            }}
          />
        )}
      </main>
    </div>
  );
}

export default App;
