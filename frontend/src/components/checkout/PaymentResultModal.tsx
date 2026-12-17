import { CheckCircle2, PackageCheck, XCircle } from 'lucide-react';
import { type Delivery, type Transaction } from '../../types/checkout.types';
import { formatCop } from '../../utils/currency';

interface PaymentResultModalProps {
  readonly transaction: Transaction;
  readonly delivery: Delivery | null;
  readonly onBackToStore: () => void;
}

export function PaymentResultModal({
  transaction,
  delivery,
  onBackToStore,
}: PaymentResultModalProps) {
  const isApproved = transaction.status === 'APPROVED';

  return (
    <div
      role="region"
      aria-label="Resultado del pago"
      className="fixed inset-0 z-40 flex items-end justify-center bg-slate-950/70 backdrop-blur-sm sm:items-center sm:p-4"
    >
      <div className="w-full max-w-md rounded-t-3xl bg-white p-6 shadow-2xl sm:rounded-3xl">
        <div className="flex flex-col items-center text-center">
          {isApproved ? (
            <div className="flex h-14 w-14 items-center justify-center rounded-full bg-emerald-100 text-emerald-600">
              <CheckCircle2 className="h-8 w-8" />
            </div>
          ) : (
            <div className="flex h-14 w-14 items-center justify-center rounded-full bg-rose-100 text-rose-600">
              <XCircle className="h-8 w-8" />
            </div>
          )}

          <h2 className="mt-4 text-xl font-bold text-slate-900">
            {isApproved ? '¡Pago Aprobado!' : 'Pago No Aprobado'}
          </h2>
          <p className="mt-1 text-sm text-slate-600">
            {transaction.statusMessage ??
              (isApproved
                ? 'Tu compra fue procesada exitosamente.'
                : 'No pudimos completar el cobro con tu tarjeta.')}
          </p>
        </div>

        <div className="mt-5 space-y-2.5 rounded-2xl border border-slate-200 bg-slate-50 p-4 text-xs">
          <div className="flex items-center justify-between">
            <span className="text-slate-500">Estado</span>
            <span
              className={`rounded-full px-2.5 py-0.5 font-semibold ${
                isApproved
                  ? 'bg-emerald-100 text-emerald-800'
                  : 'bg-rose-100 text-rose-800'
              }`}
            >
              {transaction.status}
            </span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-slate-500">Referencia</span>
            <span className="font-mono font-semibold text-slate-800">
              {transaction.reference}
            </span>
          </div>
          {transaction.cardLastFour && (
            <div className="flex items-center justify-between">
              <span className="text-slate-500">Tarjeta</span>
              <span className="font-medium text-slate-800">
                {transaction.cardBrand} •••• {transaction.cardLastFour}
              </span>
            </div>
          )}
          <div className="flex items-center justify-between border-t border-slate-200 pt-2 text-sm font-bold text-slate-900">
            <span>Total</span>
            <span>{formatCop(transaction.totalAmount)}</span>
          </div>
        </div>

        {isApproved && delivery && (
          <div className="mt-3 flex items-start gap-2.5 rounded-2xl border border-emerald-200 bg-emerald-50 p-3.5 text-xs text-emerald-900">
            <PackageCheck className="mt-0.5 h-4 w-4 shrink-0 text-emerald-700" />
            <div>
              <p className="font-semibold">
                Envío asignado ({delivery.status})
              </p>
              <p className="mt-0.5 text-emerald-800">
                {delivery.address}, {delivery.city}, {delivery.department}
              </p>
            </div>
          </div>
        )}

        <button
          type="button"
          onClick={onBackToStore}
          className="mt-5 w-full rounded-xl bg-slate-900 px-4 py-3 text-sm font-semibold text-white transition hover:bg-slate-800"
        >
          Volver a la tienda
        </button>
      </div>
    </div>
  );
}
