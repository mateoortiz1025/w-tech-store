import { ChevronDown, RefreshCw } from 'lucide-react';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { fetchProducts } from '../../services/api';
import { setProducts, startCheckout } from '../../store/checkoutSlice';
import { useAppDispatch, useAppSelector } from '../../store/hooks';
import { type Product } from '../../types/checkout.types';
import { ProductCard } from './ProductCard';

type SortOption = 'name' | 'price-asc' | 'price-desc' | 'stock-desc';

interface ProductCatalogProps {
  readonly refreshKey?: number;
}

export function ProductCatalog({ refreshKey = 0 }: ProductCatalogProps) {
  const dispatch = useAppDispatch();
  const products = useAppSelector((state) => state.checkout.products);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [sortBy, setSortBy] = useState<SortOption>('name');
  const [onlyInStock, setOnlyInStock] = useState(false);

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

  const visibleProducts = useMemo(() => {
    const filtered = onlyInStock
      ? products.filter((product) => product.stock > 0)
      : products;

    return [...filtered].sort((a, b) => {
      switch (sortBy) {
        case 'price-asc':
          return a.price - b.price;
        case 'price-desc':
          return b.price - a.price;
        case 'stock-desc':
          return b.stock - a.stock;
        case 'name':
        default:
          return a.name.localeCompare(b.name, 'es');
      }
    });
  }, [products, sortBy, onlyInStock]);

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
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-2 rounded-2xl border border-slate-200 bg-white px-3.5 py-2.5 shadow-xs sm:px-4 sm:py-3">
        <div className="flex shrink-0 items-center gap-3">
          <span className="hidden text-xs font-medium text-slate-500 sm:inline">
            {visibleProducts.length}{' '}
            {visibleProducts.length === 1 ? 'producto' : 'productos'}
          </span>
          <button
            type="button"
            aria-pressed={onlyInStock}
            onClick={() => setOnlyInStock((prev) => !prev)}
            className={`whitespace-nowrap rounded-full border px-3.5 py-2 text-sm font-medium transition sm:px-3 sm:py-1.5 sm:text-xs ${
              onlyInStock
                ? 'border-slate-900 bg-slate-900 text-white'
                : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100'
            }`}
          >
            Solo disponibles
          </button>
        </div>

        <div className="relative flex min-w-0 items-center">
          <select
            aria-label="Ordenar productos"
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as SortOption)}
            className="max-w-full appearance-none rounded-xl border border-slate-200 bg-slate-50 py-1.5 pr-7 pl-3 text-base font-medium text-slate-700 transition hover:bg-slate-100 focus:border-slate-900 focus:outline-none sm:text-xs"
          >
            <option value="name">Nombre (A–Z)</option>
            <option value="price-asc">Menor precio</option>
            <option value="price-desc">Mayor precio</option>
            <option value="stock-desc">Mayor stock</option>
          </select>
          <ChevronDown
            className="pointer-events-none absolute right-2.5 h-3.5 w-3.5 text-slate-500"
            aria-hidden="true"
          />
        </div>
      </div>

      {visibleProducts.length === 0 ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center">
          <p className="text-sm text-slate-600">
            No hay productos disponibles con el filtro actual.
          </p>
          <button
            type="button"
            onClick={() => setOnlyInStock(false)}
            className="mt-3 rounded-xl bg-slate-900 px-4 py-2 text-xs font-semibold text-white transition hover:bg-slate-800"
          >
            Mostrar todos
          </button>
        </div>
      ) : (
        <section className="grid grid-cols-1 gap-5 sm:grid-cols-2">
          {visibleProducts.map((product) => (
            <ProductCard
              key={`${product.id}-${refreshKey}`}
              product={product}
              onPayClick={handlePayClick}
            />
          ))}
        </section>
      )}
    </div>
  );
}
