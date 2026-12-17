import { type CardBrand } from '../types/checkout.types';

export function normalizeCardDigits(value: string): string {
  return value.replaceAll(/\D/g, '').slice(0, 19);
}

export function formatCardNumber(value: string): string {
  const digits = normalizeCardDigits(value);
  return digits.replace(/(\d{4})(?=\d)/g, '$1 ');
}

export function detectCardBrand(cardNumber: string): CardBrand {
  const digits = normalizeCardDigits(cardNumber);

  if (digits.startsWith('4')) {
    return 'VISA';
  }

  if (/^(5[1-5]|222[1-9]|22[3-9]\d|2[3-6]\d{2}|27[01]\d|2720)/.test(digits)) {
    return 'MASTERCARD';
  }

  return 'OTHER';
}

export function isValidLuhn(cardNumber: string): boolean {
  const digits = normalizeCardDigits(cardNumber);
  if (digits.length < 13 || digits.length > 19) {
    return false;
  }

  let sum = 0;
  let shouldDouble = false;

  for (let i = digits.length - 1; i >= 0; i--) {
    let digit = Number(digits[i]);
    if (shouldDouble) {
      digit *= 2;
      if (digit > 9) {
        digit -= 9;
      }
    }
    sum += digit;
    shouldDouble = !shouldDouble;
  }

  return sum % 10 === 0;
}

export const MAX_EXPIRY_YEARS_AHEAD = 15;

export function isValidExpiry(expMonth: string, expYear: string): boolean {
  if (!/^(0[1-9]|1[0-2])$/.test(expMonth) || !/^\d{2}$/.test(expYear)) {
    return false;
  }

  const now = new Date();
  const currentFullYear = now.getFullYear();
  const currentMonth = now.getMonth() + 1;
  const century = Math.floor(currentFullYear / 100) * 100;
  const fullYear = century + Number(expYear);
  const month = Number(expMonth);

  if (fullYear > currentFullYear + MAX_EXPIRY_YEARS_AHEAD) {
    return false;
  }

  return (
    fullYear > currentFullYear ||
    (fullYear === currentFullYear && month >= currentMonth)
  );
}
