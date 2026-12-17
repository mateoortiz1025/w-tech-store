import { useEffect, useState } from 'react';
import { ProductCatalog } from './components/catalog/ProductCatalog';
import {
  type CardSensitivePayload,
  PaymentModal,
} from './components/checkout/PaymentModal';
import { PaymentResultModal } from './components/checkout/PaymentResultModal';
import { SummaryBackdrop } from './components/checkout/SummaryBackdrop';
import { useBodyScrollLock } from './hooks/useBodyScrollLock';
import {
  createTransaction,
  fetchCheckoutFees,
  payTransaction,
} from './services/api';
import {
  resetCheckout,
  saveCheckoutDetails,
  setFees,
  setPaymentOutcome,
  setStep,
} from './store/checkoutSlice';
import { useAppDispatch, useAppSelector } from './store/hooks';

export function App() {
  const dispatch = useAppDispatch();
  const {
    step,
    fees,
    selectedProduct,
    quantity,
    customer,
    delivery,
    cardBrand,
    cardLastFour,
    transaction,
    deliveryResult,
  } = useAppSelector((state) => state.checkout);

  const [cardPayload, setCardPayload] = useState<CardSensitivePayload | null>(
    null,
  );
  const [isProcessing, setIsProcessing] = useState(false);
  const [paymentError, setPaymentError] = useState<string | null>(null);
  const [catalogRefreshKey, setCatalogRefreshKey] = useState(0);

  useEffect(() => {
    void fetchCheckoutFees()
      .then((data) => dispatch(setFees(data)))
      .catch(() => undefined);
  }, [dispatch]);

  useBodyScrollLock(step !== 'PRODUCT');

  const handleConfirmPay = async () => {
    if (!selectedProduct || !cardPayload || isProcessing) return;

    setIsProcessing(true);
    setPaymentError(null);

    try {
      const created = await createTransaction({
        productId: selectedProduct.id,
        quantity,
        customer,
        delivery,
      });

      const paid = await payTransaction(created.transaction.id, {
        card: {
          number: cardPayload.number,
          cvc: cardPayload.cvc,
          expMonth: cardPayload.expMonth,
          expYear: cardPayload.expYear,
          cardHolder: cardPayload.cardHolder,
        },
        installments: cardPayload.installments,
      });

      setCardPayload(null);
      dispatch(
        setPaymentOutcome({
          transaction: paid.transaction,
          delivery: paid.delivery,
          updatedProduct: paid.product,
        }),
      );
    } catch (err) {
      setPaymentError(
        err instanceof Error
          ? err.message
          : 'Ocurrió un error al procesar tu pago.',
      );
    } finally {
      setIsProcessing(false);
    }
  };

  const handleBackToStore = () => {
    setCardPayload(null);
    setPaymentError(null);
    dispatch(resetCheckout());
    setCatalogRefreshKey((prev) => prev + 1);
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <header className="sticky top-0 z-10 border-b border-slate-200 bg-white/95 backdrop-blur">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-3.5">
          <div className="flex items-center gap-2.5">
            <img
              src="/favicon.svg"
              alt="W Tech Store"
              className="h-8 w-8 rounded-lg"
            />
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

        <ProductCatalog refreshKey={catalogRefreshKey} />

        {step === 'PAYMENT_MODAL' && selectedProduct && (
          <PaymentModal
            product={selectedProduct}
            quantity={quantity}
            initialCustomer={customer}
            initialDelivery={delivery}
            onClose={() => {
              setCardPayload(null);
              setPaymentError(null);
              dispatch(resetCheckout());
            }}
            onSubmit={(data) => {
              setPaymentError(null);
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
            baseFee={fees.baseFee}
            deliveryFee={fees.deliveryFee}
            customer={customer}
            delivery={delivery}
            cardBrand={cardBrand}
            cardLastFour={cardLastFour}
            hasCardInMemory={cardPayload !== null}
            isProcessing={isProcessing}
            errorMessage={paymentError}
            onEdit={() => {
              setPaymentError(null);
              dispatch(setStep('PAYMENT_MODAL'));
            }}
            onConfirmPay={() => void handleConfirmPay()}
          />
        )}

        {step === 'RESULT' && transaction && (
          <PaymentResultModal
            transaction={transaction}
            delivery={deliveryResult}
            onBackToStore={handleBackToStore}
          />
        )}
      </main>
    </div>
  );
}

export default App;
