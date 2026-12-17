export function App() {
  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-4">
          <span className="text-lg font-bold tracking-tight text-slate-900">
            W Tech Store
          </span>
          <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-medium text-emerald-700">
            Pago Seguro
          </span>
        </div>
      </header>
      <main className="mx-auto max-w-5xl px-4 py-6">
        <h1 className="text-2xl font-bold text-slate-900">
          Catálogo de Tecnología
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          Selecciona un producto para pagar con tarjeta de crédito.
        </p>
      </main>
    </div>
  );
}

export default App;
