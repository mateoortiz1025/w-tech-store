import { ShoppingBag } from 'lucide-react';
import { ProductCatalog } from './components/ProductCatalog';
import { resetCheckout } from './store/checkoutSlice';
import { useAppDispatch, useAppSelector } from './store/hooks';

export function App() {
  const dispatch = useAppDispatch();
  const step = useAppSelector((state) => state.checkout.step);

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

        {step !== 'PRODUCT' && (
          <div className="mt-6 flex items-center justify-between rounded-xl border border-sky-200 bg-sky-50 px-4 py-3 text-sm text-sky-900">
            <span>
              Paso seleccionado en Redux: <strong>{step}</strong> (el modal de
              pago se construirá en el Paso 4.3).
            </span>
            <button
              type="button"
              onClick={() => dispatch(resetCheckout())}
              className="ml-3 shrink-0 font-semibold text-sky-700 underline"
            >
              Volver
            </button>
          </div>
        )}
      </main>
    </div>
  );
}

export default App;
