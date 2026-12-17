import { CreditCard } from 'lucide-react';
import { type CardBrand } from '../../types/checkout.types';

interface CardBrandLogoProps {
  readonly brand: CardBrand;
}

export function CardBrandLogo({ brand }: CardBrandLogoProps) {
  if (brand === 'VISA') {
    return (
      <span
        aria-label="VISA"
        className="inline-flex items-center rounded bg-blue-950 px-2 py-0.5 text-[11px] font-black tracking-wider text-white"
      >
        VISA
      </span>
    );
  }

  if (brand === 'MASTERCARD') {
    return (
      <span
        aria-label="MasterCard"
        className="inline-flex items-center gap-1 rounded bg-slate-900 px-2 py-0.5"
      >
        <svg viewBox="0 0 32 20" className="h-3.5 w-6" aria-hidden="true">
          <circle cx="11" cy="10" r="8" fill="#EB001B" />
          <circle cx="21" cy="10" r="8" fill="#F79E1B" fillOpacity="0.9" />
        </svg>
        <span className="text-[10px] font-semibold text-white">MC</span>
      </span>
    );
  }

  return <CreditCard className="h-5 w-5 text-slate-400" aria-hidden="true" />;
}
