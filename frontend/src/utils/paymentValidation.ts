import { isValidExpiry, isValidLuhn, normalizeCardDigits } from './card';

export type FieldErrorKey =
  | 'cardNumber'
  | 'cardHolder'
  | 'expMonth'
  | 'expYear'
  | 'cvc'
  | 'fullName'
  | 'email'
  | 'phone'
  | 'address';

export type FieldErrors = Partial<Record<FieldErrorKey, string>>;

export interface PaymentFormValues {
  readonly cardNumber: string;
  readonly cardHolder: string;
  readonly expMonth: string;
  readonly expYear: string;
  readonly cvc: string;
  readonly fullName: string;
  readonly email: string;
  readonly phone: string;
  readonly address: string;
}

const NAME_REGEX = /^[a-zA-ZÀ-ÿ\s'.-]{2,}$/;
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function validateCardNumberField(cardNumber: string): string | undefined {
  const digits = normalizeCardDigits(cardNumber);
  if (digits.length > 0 && !isValidLuhn(digits)) {
    return 'Número de tarjeta inválido.';
  }
  return undefined;
}

export function validateEmailField(email: string): string | undefined {
  const trimmed = email.trim();
  if (trimmed.length > 0 && !EMAIL_REGEX.test(trimmed)) {
    return 'Correo electrónico inválido.';
  }
  return undefined;
}

export function validatePaymentForm(values: PaymentFormValues): FieldErrors {
  const errors: FieldErrors = {};
  const digits = normalizeCardDigits(values.cardNumber);

  if (!isValidLuhn(digits)) {
    errors.cardNumber = 'Número de tarjeta inválido.';
  }
  if (!NAME_REGEX.test(values.cardHolder.trim()) || values.cardHolder.trim().length < 3) {
    errors.cardHolder = 'Ingresa un nombre de titular válido (solo letras).';
  }
  if (!/^(0[1-9]|1[0-2])$/.test(values.expMonth.trim())) {
    errors.expMonth = 'Mes inválido (01-12).';
  }
  if (!isValidExpiry(values.expMonth.trim(), values.expYear.trim())) {
    errors.expYear = 'Año inválido o vencido.';
  }
  if (!/^\d{3,4}$/.test(values.cvc.trim())) {
    errors.cvc = '3 o 4 dígitos.';
  }
  if (!NAME_REGEX.test(values.fullName.trim())) {
    errors.fullName = 'Ingresa un nombre completo válido (solo letras).';
  }
  if (!EMAIL_REGEX.test(values.email.trim())) {
    errors.email = 'Correo electrónico inválido.';
  }
  const phoneDigits = values.phone.replaceAll(/\D/g, '');
  if (phoneDigits.length !== 10) {
    errors.phone = 'Ingresa un teléfono válido de 10 dígitos.';
  }
  if (values.address.trim().length < 5) {
    errors.address = 'Ingresa una dirección válida.';
  }

  return errors;
}

export function getFieldInputClass(hasError: boolean): string {
  return `w-full rounded-xl border px-3.5 py-2.5 text-base placeholder:text-sm sm:text-sm focus:outline-none ${
    hasError
      ? 'border-rose-400 bg-rose-50/40 focus:border-rose-600'
      : 'border-slate-300 focus:border-slate-900'
  }`;
}
