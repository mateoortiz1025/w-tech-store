import { CreditCard, Minus, Plus } from 'lucide-react';
import { useEffect, useState } from 'react';
import { type Product } from '../../types/checkout.types';
import { formatCop } from '../../utils/currency';

interface ProductCardProps {
  readonly product: Product;
  readonly onPayClick: (product: Product, quantity: number) => void;
}

export function ProductCard({ product, onPayClick }: ProductCardProps) {
  const [quantity, setQuantity] = useState(1);
  const [priceBump, setPriceBump] = useState(false);

  const isOutOfStock = product.stock <= 0;
  const totalPrice = product.price * quantity;

  useEffect(() => {
    if (quantity === 1) return;
    setPriceBump(true);
    const timer = setTimeout(() => setPriceBump(false), 180);
    return () => clearTimeout(timer);
  }, [quantity]);

  const handleDecrease = () => {
    setPriceBump(true);
    setQuantity((prev) => Math.max(1, prev - 1));
    setTimeout(() => setPriceBump(false), 180);
  };

  const handleIncrease = () => {
    setQuantity((prev) => Math.min(product.stock, prev + 1));
  };

  return (
    <article className="flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition hover:shadow-md">
      <div className="relative aspect-[16/10] w-full overflow-hidden bg-slate-900">
        <img
          src={product.imageUrl}
          alt={product.name}
          loading="lazy"
          className="h-full w-full object-cover"
        />
        <span
          className={`absolute top-3 right-3 rounded-full px-3 py-1 text-xs font-semibold ${
            isOutOfStock
              ? 'bg-rose-100 text-rose-700'
              : 'bg-emerald-100 text-emerald-800'
          }`}
        >
          {isOutOfStock ? 'Agotado' : `${product.stock} disponibles`}
        </span>
      </div>

      <div className="flex flex-1 flex-col justify-between p-4 sm:p-5">
        <div>
          <h2 className="text-base font-semibold text-slate-900 sm:text-lg">
            {product.name}
          </h2>
          <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
            {product.description}
          </p>
        </div>

        <div className="mt-5 border-t border-slate-100 pt-4">
          <div className="flex items-center justify-between gap-2">
            <div>
              <span className="block text-xs text-slate-500">
                {quantity > 1
                  ? `${formatCop(product.price)} c/u`
                  : 'Precio unitario'}
              </span>
              <span
                data-testid={`total-price-${product.id}`}
                className={`inline-block origin-left text-xl font-bold transition-all duration-200 ${
                  priceBump
                    ? 'scale-105 text-emerald-700'
                    : 'scale-100 text-slate-900'
                }`}
              >
                {formatCop(totalPrice)}
              </span>
            </div>

            {!isOutOfStock && (
              <div className="flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 p-1">
                <button
                  type="button"
                  aria-label={`Disminuir cantidad de ${product.name}`}
                  onClick={handleDecrease}
                  disabled={quantity <= 1}
                  className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-700 transition hover:bg-white active:scale-90 disabled:opacity-40"
                >
                  <Minus className="h-4 w-4" />
                </button>
                <span
                  data-testid={`quantity-${product.id}`}
                  className="min-w-6 text-center text-sm font-semibold text-slate-900"
                >
                  {quantity}
                </span>
                <button
                  type="button"
                  aria-label={`Aumentar cantidad de ${product.name}`}
                  onClick={handleIncrease}
                  disabled={quantity >= product.stock}
                  className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-700 transition hover:bg-white active:scale-90 disabled:opacity-40"
                >
                  <Plus className="h-4 w-4" />
                </button>
              </div>
            )}
          </div>

          <button
            type="button"
            disabled={isOutOfStock}
            onClick={() => onPayClick(product, quantity)}
            className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl bg-slate-900 px-4 py-3 text-sm font-semibold text-white transition hover:bg-slate-800 active:scale-[0.99] disabled:cursor-not-allowed disabled:bg-slate-300"
          >
            <CreditCard className="h-4 w-4" />
            Pay with credit card
          </button>
        </div>
      </div>
    </article>
  );
}
