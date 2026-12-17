import { ChevronDown } from 'lucide-react';
import { type CardBrand } from '../types/checkout.types';
import { formatCardNumber } from '../utils/card';
import {
  type FieldErrorKey,
  type FieldErrors,
  getFieldInputClass,
} from '../utils/paymentValidation';
import { CardBrandLogo } from './CardBrandLogo';

interface CreditCardFieldsProps {
  readonly cardNumber: string;
  readonly cardHolder: string;
  readonly expMonth: string;
  readonly expYear: string;
  readonly cvc: string;
  readonly installments: number;
  readonly brand: CardBrand;
  readonly errors: FieldErrors;
  readonly onClearError: (field: FieldErrorKey) => void;
  readonly onCardNumberChange: (value: string) => void;
  readonly onCardNumberBlur: () => void;
  readonly onCardHolderChange: (value: string) => void;
  readonly onExpMonthChange: (value: string) => void;
  readonly onExpYearChange: (value: string) => void;
  readonly onCvcChange: (value: string) => void;
  readonly onInstallmentsChange: (value: number) => void;
}

export function CreditCardFields({
  cardNumber,
  cardHolder,
  expMonth,
  expYear,
  cvc,
  installments,
  brand,
  errors,
  onClearError,
  onCardNumberChange,
  onCardNumberBlur,
  onCardHolderChange,
  onExpMonthChange,
  onExpYearChange,
  onCvcChange,
  onInstallmentsChange,
}: CreditCardFieldsProps) {
  return (
    <fieldset className="space-y-3">
      <legend className="text-xs font-semibold tracking-wide text-slate-500 uppercase">
        Tarjeta de Crédito
      </legend>

      <div>
        <label htmlFor="cc-number" className="mb-1 block text-xs font-medium text-slate-700">
          Número de tarjeta
        </label>
        <div className="relative flex items-center">
          <input
            id="cc-number"
            type="text"
            inputMode="numeric"
            autoComplete="cc-number"
            autoFocus
            placeholder="•••• •••• •••• ••••"
            value={cardNumber}
            onChange={(e) => {
              onClearError('cardNumber');
              onCardNumberChange(formatCardNumber(e.target.value));
            }}
            onBlur={onCardNumberBlur}
            className={`${getFieldInputClass(Boolean(errors.cardNumber))} pr-20`}
          />
          <div className="pointer-events-none absolute right-3">
            <CardBrandLogo brand={brand} />
          </div>
        </div>
        {errors.cardNumber && (
          <p role="alert" className="mt-1 text-xs text-rose-600">
            {errors.cardNumber}
          </p>
        )}
      </div>

      <div>
        <label htmlFor="cc-holder" className="mb-1 block text-xs font-medium text-slate-700">
          Titular de la tarjeta
        </label>
        <input
          id="cc-holder"
          type="text"
          autoComplete="cc-name"
          placeholder="Nombre como aparece en la tarjeta"
          value={cardHolder}
          onChange={(e) => {
            onClearError('cardHolder');
            onCardHolderChange(e.target.value.replaceAll(/[0-9]/g, ''));
          }}
          className={`${getFieldInputClass(Boolean(errors.cardHolder))} uppercase`}
        />
        {errors.cardHolder && (
          <p role="alert" className="mt-1 text-xs text-rose-600">
            {errors.cardHolder}
          </p>
        )}
      </div>

      <div className="grid grid-cols-3 gap-2.5">
        <div>
          <label htmlFor="cc-exp-month" className="mb-1 block text-xs font-medium text-slate-700">
            Mes (MM)
          </label>
          <input
            id="cc-exp-month"
            type="text"
            inputMode="numeric"
            autoComplete="cc-exp-month"
            maxLength={2}
            placeholder="MM"
            value={expMonth}
            onChange={(e) => {
              onClearError('expMonth');
              onExpMonthChange(e.target.value.replaceAll(/\D/g, ''));
            }}
            className={getFieldInputClass(Boolean(errors.expMonth))}
          />
          {errors.expMonth && (
            <p role="alert" className="mt-1 text-xs text-rose-600">
              {errors.expMonth}
            </p>
          )}
        </div>
        <div>
          <label htmlFor="cc-exp-year" className="mb-1 block text-xs font-medium text-slate-700">
            Año (AA)
          </label>
          <input
            id="cc-exp-year"
            type="text"
            inputMode="numeric"
            autoComplete="cc-exp-year"
            maxLength={2}
            placeholder="AA"
            value={expYear}
            onChange={(e) => {
              onClearError('expYear');
              onExpYearChange(e.target.value.replaceAll(/\D/g, ''));
            }}
            className={getFieldInputClass(Boolean(errors.expYear))}
          />
          {errors.expYear && (
            <p role="alert" className="mt-1 text-xs text-rose-600">
              {errors.expYear}
            </p>
          )}
        </div>
        <div>
          <label htmlFor="cc-cvc" className="mb-1 block text-xs font-medium text-slate-700">
            CVC
          </label>
          <input
            id="cc-cvc"
            type="password"
            inputMode="numeric"
            autoComplete="cc-csc"
            maxLength={4}
            placeholder="•••"
            value={cvc}
            onChange={(e) => {
              onClearError('cvc');
              onCvcChange(e.target.value.replaceAll(/\D/g, ''));
            }}
            className={getFieldInputClass(Boolean(errors.cvc))}
          />
          {errors.cvc && (
            <p role="alert" className="mt-1 text-xs text-rose-600">
              {errors.cvc}
            </p>
          )}
        </div>
      </div>

      <div>
        <label htmlFor="cc-installments" className="mb-1 block text-xs font-medium text-slate-700">
          Cuotas
        </label>
        <div className="relative flex items-center">
          <select
            id="cc-installments"
            value={installments}
            onChange={(e) => onInstallmentsChange(Number(e.target.value))}
            className="w-full appearance-none rounded-xl border border-slate-300 bg-white py-2.5 pr-10 pl-3.5 text-sm focus:border-slate-900 focus:outline-none"
          >
            {[1, 3, 6, 12, 24].map((n) => (
              <option key={n} value={n}>
                {n === 1 ? '1 cuota (sin interés)' : `${n} cuotas`}
              </option>
            ))}
          </select>
          <ChevronDown className="pointer-events-none absolute right-3 h-4 w-4 text-slate-500" aria-hidden="true" />
        </div>
      </div>
    </fieldset>
  );
}
