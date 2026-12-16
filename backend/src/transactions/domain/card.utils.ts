import { type CardBrand } from './transaction.entity';

/**
 * Strips non-digit characters from a card number.
 */
export function normalizeCardNumber(cardNumber: string): string {
  return cardNumber.replaceAll(/\D/g, '');
}

/**
 * Detects VISA or MASTERCARD based on standard BIN prefixes.
 */
export function detectCardBrand(cardNumber: string): CardBrand {
  const digits = normalizeCardNumber(cardNumber);

  if (digits.startsWith('4')) {
    return 'VISA';
  }

  if (/^(5[1-5]|222[1-9]|22[3-9]\d|2[3-6]\d{2}|27[01]\d|2720)/.test(digits)) {
    return 'MASTERCARD';
  }

  return 'OTHER';
}

/**
 * Extracts only the last 4 digits for safe storage (PCI-DSS).
 */
export function extractCardLastFour(cardNumber: string): string {
  const digits = normalizeCardNumber(cardNumber);
  return digits.slice(-4);
}

/**
 * Validates card number structure using the Luhn algorithm.
 */
export function isValidLuhn(cardNumber: string): boolean {
  const digits = normalizeCardNumber(cardNumber);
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
