import {
  detectCardBrand,
  formatCardNumber,
  isValidExpiry,
  isValidLuhn,
  MAX_EXPIRY_YEARS_AHEAD,
  normalizeCardDigits,
} from './card';

describe('card utils', () => {
  it('normalizes and formats card numbers in groups of 4', () => {
    expect(normalizeCardDigits('4242-4242 4242')).toBe('424242424242');
    expect(formatCardNumber('4242424242424242')).toBe('4242 4242 4242 4242');
  });

  it('detects VISA, MASTERCARD and OTHER brands', () => {
    expect(detectCardBrand('4242')).toBe('VISA');
    expect(detectCardBrand('5454')).toBe('MASTERCARD');
    expect(detectCardBrand('2221')).toBe('MASTERCARD');
    expect(detectCardBrand('3782')).toBe('OTHER');
  });

  it('validates Luhn numbers', () => {
    expect(isValidLuhn('4242 4242 4242 4242')).toBe(true);
    expect(isValidLuhn('4242 4242 4242 4243')).toBe(false);
    expect(isValidLuhn('1234')).toBe(false);
  });

  it('validates card expiry date', () => {
    const tooFarYear = String(
      (new Date().getFullYear() + MAX_EXPIRY_YEARS_AHEAD + 1) % 100,
    ).padStart(2, '0');

    expect(isValidExpiry('12', '30')).toBe(true);
    expect(isValidExpiry('13', '30')).toBe(false);
    expect(isValidExpiry('01', '20')).toBe(false);
    expect(isValidExpiry('12', tooFarYear)).toBe(false);
    expect(isValidExpiry('12', '99')).toBe(false);
  });
});
