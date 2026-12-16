import {
  detectCardBrand,
  extractCardLastFour,
  isValidLuhn,
  normalizeCardNumber,
} from './card.utils';

describe('card.utils', () => {
  it('normalizes spaces and dashes', () => {
    expect(normalizeCardNumber('4242-4242 4242 4242')).toBe('4242424242424242');
  });

  it('detects VISA, MASTERCARD and OTHER brands', () => {
    expect(detectCardBrand('4242424242424242')).toBe('VISA');
    expect(detectCardBrand('5454545454545454')).toBe('MASTERCARD');
    expect(detectCardBrand('2221000000000009')).toBe('MASTERCARD');
    expect(detectCardBrand('378282246310005')).toBe('OTHER');
  });

  it('extracts last four digits', () => {
    expect(extractCardLastFour('4242424242424242')).toBe('4242');
  });

  it('validates card numbers using Luhn algorithm', () => {
    expect(isValidLuhn('4242424242424242')).toBe(true);
    expect(isValidLuhn('4242424242424243')).toBe(false);
    expect(isValidLuhn('1234')).toBe(false);
  });
});
