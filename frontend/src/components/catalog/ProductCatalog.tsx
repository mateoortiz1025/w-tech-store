import { RefreshCw } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { fetchProducts } from '../../services/api';
import { setProducts, startCheckout } from '../../store/checkoutSlice';
import { useAppDispatch, useAppSelector } from '../../store/hooks';
import { type Product } from '../../types/checkout.types';
import { ProductCard } from './ProductCard';

interface ProductCatalogProps {
  readonly refreshKey?: number;
}

export function ProductCatalog({ refreshKey = 0 }: ProductCatalogProps) {
  const dispatch = useAppDispatch();
  const products = useAppSelector((state) => state.checkout.products);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadProducts = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await fetchProducts();
      dispatch(setProducts(data));
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Error inesperado al cargar los productos.',
      );
    } finally {
      setLoading(false);
    }
  }, [dispatch]);

  useEffect(() => {
    void loadProducts();
  }, [loadProducts, refreshKey]);

  const handlePayClick = (product: Product, quantity: number) => {
    dispatch(startCheckout({ product, quantity }));
  };

  if (loading && products.length === 0) {
    return (
      <div
        aria-label="Cargando productos"
        className="grid grid-cols-1 gap-5 sm:grid-cols-2"
      >
        {[1, 2, 3, 4].map((item) => (
          <div
            key={item}
            className="h-80 animate-pulse rounded-2xl border border-slate-200 bg-white"
          />
        ))}
      </div>
    );
  }

  if (error && products.length === 0) {
    return (
      <div className="rounded-2xl border border-rose-200 bg-rose-50 p-6 text-center">
        <p className="text-sm font-medium text-rose-800">{error}</p>
        <button
          type="button"
          onClick={() => void loadProducts()}
          className="mt-4 inline-flex items-center gap-2 rounded-xl bg-rose-700 px-4 py-2 text-sm font-semibold text-white transition hover:bg-rose-800"
        >
          <RefreshCw className="h-4 w-4" />
          Reintentar
        </button>
      </div>
    );
  }

  return (
    <section className="grid grid-cols-1 gap-5 sm:grid-cols-2">
      {products.map((product) => (
        <ProductCard
          key={`${product.id}-${refreshKey}`}
          product={product}
          onPayClick={handlePayClick}
        />
      ))}
    </section>
  );
}
