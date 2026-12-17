import { ArrowLeft, Loader2, Lock, MapPin } from 'lucide-react';
import {
  type CardBrand,
  type CustomerForm,
  type DeliveryForm,
  type Product,
} from '../../types/checkout.types';
import { formatCop } from '../../utils/currency';
import { CardBrandLogo } from './CardBrandLogo';

interface SummaryBackdropProps {
  readonly product: Product;
  readonly quantity: number;
  readonly baseFee: number;
  readonly deliveryFee: number;
  readonly customer: CustomerForm;
  readonly delivery: DeliveryForm;
  readonly cardBrand: CardBrand | null;
  readonly cardLastFour: string | null;
  readonly hasCardInMemory: boolean;
  readonly isProcessing?: boolean;
  readonly errorMessage?: string | null;
  readonly onEdit: () => void;
  readonly onConfirmPay: () => void;
}

export function SummaryBackdrop({
  product,
  quantity,
  baseFee,
  deliveryFee,
  customer,
  delivery,
  cardBrand,
  cardLastFour,
  hasCardInMemory,
  isProcessing = false,
  errorMessage = null,
  onEdit,
  onConfirmPay,
}: SummaryBackdropProps) {
  const productAmount = product.price * quantity;
  const totalAmount = productAmount + baseFee + deliveryFee;

  return (
    <div
      role="region"
      aria-label="Resumen de pago"
      className="fixed inset-0 z-30 flex flex-col justify-end bg-slate-950/70 backdrop-blur-sm sm:items-center sm:justify-center sm:p-4"
    >
      <div className="w-full max-w-lg rounded-t-3xl bg-white shadow-2xl sm:rounded-3xl">
        <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
          <button
            type="button"
            onClick={onEdit}
            disabled={isProcessing}
            className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 transition hover:text-slate-900 disabled:opacity-50"
          >
            <ArrowLeft className="h-4 w-4" />
            Editar datos
          </button>
          <span className="text-sm font-bold text-slate-900">
            Resumen del Pago
          </span>
          <span className="w-16" aria-hidden="true" />
        </div>

        <div className="space-y-4 p-5">
          <div className="flex items-center gap-3 rounded-2xl bg-slate-50 p-3">
            <img
              src={product.imageUrl}
              alt={product.name}
              className="h-14 w-20 rounded-xl bg-slate-900 object-cover"
            />
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-semibold text-slate-900">
                {product.name}
              </p>
              <p className="text-xs text-slate-500">
                Cantidad: {quantity} · {formatCop(product.price)} c/u
              </p>
            </div>
          </div>

          <div className="space-y-2 rounded-2xl border border-slate-200 p-4 text-sm">
            <div className="flex items-center justify-between text-slate-600">
              <span>Producto ({quantity} u.)</span>
              <span className="font-medium text-slate-900">
                {formatCop(productAmount)}
              </span>
            </div>
            <div className="flex items-center justify-between text-slate-600">
              <span>Tarifa base</span>
              <span className="font-medium text-slate-900">
                {formatCop(baseFee)}
              </span>
            </div>
            <div className="flex items-center justify-between text-slate-600">
              <span>Costo de envío</span>
              <span className="font-medium text-slate-900">
                {formatCop(deliveryFee)}
              </span>
            </div>
            <div className="flex items-center justify-between border-t border-slate-200 pt-2.5 text-base font-bold text-slate-900">
              <span>Total a pagar</span>
              <span>{formatCop(totalAmount)}</span>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-2.5 text-xs text-slate-600 sm:grid-cols-2">
            <div className="flex items-center gap-2 rounded-xl bg-slate-50 px-3 py-2.5">
              {cardBrand && <CardBrandLogo brand={cardBrand} />}
              <span className="font-medium text-slate-800">
                •••• {cardLastFour ?? '----'}
              </span>
            </div>
            <div className="flex items-center gap-2 rounded-xl bg-slate-50 px-3 py-2.5">
              <MapPin className="h-4 w-4 shrink-0 text-slate-500" />
              <span className="truncate">
                {delivery.address}, {delivery.city}
              </span>
            </div>
          </div>

          <p className="text-xs text-slate-500">
            Recibo para: <strong className="text-slate-700">{customer.fullName}</strong> ({customer.email})
          </p>

          {!hasCardInMemory && (
            <div className="rounded-xl border border-amber-200 bg-amber-50 px-3.5 py-2.5 text-xs text-amber-800">
              Por seguridad, al recargar la página debes volver a ingresar tu número de tarjeta y CVC.
            </div>
          )}

          {errorMessage && (
            <div
              role="alert"
              className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-700"
            >
              {errorMessage}
            </div>
          )}

          <button
            type="button"
            disabled={isProcessing || !hasCardInMemory}
            aria-busy={isProcessing}
            onClick={onConfirmPay}
            className={`flex w-full items-center justify-center gap-2 rounded-xl px-4 py-3.5 text-sm font-semibold text-white transition ${
              isProcessing
                ? 'cursor-wait bg-emerald-700'
                : 'bg-emerald-600 hover:bg-emerald-700 disabled:cursor-not-allowed disabled:bg-slate-300'
            }`}
          >
            {isProcessing ? (
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
            ) : (
              <Lock className="h-4 w-4" aria-hidden="true" />
            )}
            {isProcessing
              ? 'Procesando pago...'
              : `Confirmar y pagar ${formatCop(totalAmount)}`}
          </button>
        </div>
      </div>
    </div>
  );
}
