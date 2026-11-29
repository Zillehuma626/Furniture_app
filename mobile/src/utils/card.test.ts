import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import {
  detectBrand,
  expectedCvvLength,
  formatCardNumber,
  formatExpiry,
  isBefore,
  isNotExpired,
  isValidCardNumber,
  isValidCvv,
  parseExpiry,
  passesLuhn,
} from './card.ts';

// Run with: npm test
// These are pure functions with no React Native imports, so Node can run
// them directly with its built-in test runner and type stripping.

describe('passesLuhn', () => {
  it('accepts the standard public test numbers', () => {
    assert.equal(passesLuhn('4242424242424242'), true);
    assert.equal(passesLuhn('4000056655665556'), true);
    assert.equal(passesLuhn('5555555555554444'), true);
    assert.equal(passesLuhn('2223003122003222'), true);
    assert.equal(passesLuhn('378282246310005'), true);
  });

  it('rejects a single mistyped digit', () => {
    assert.equal(passesLuhn('4242424242424243'), false);
  });

  it('rejects transposed digits', () => {
    assert.equal(passesLuhn('4242424242424224'), false);
  });

  it('rejects anything too short or non-numeric', () => {
    assert.equal(passesLuhn(''), false);
    assert.equal(passesLuhn('4242'), false);
    assert.equal(passesLuhn('4242abcd42424242'), false);
  });
});

describe('detectBrand', () => {
  it('identifies the brands the app shows', () => {
    assert.equal(detectBrand('4242424242424242'), 'visa');
    assert.equal(detectBrand('5555555555554444'), 'mastercard');
    assert.equal(detectBrand('378282246310005'), 'amex');
  });

  it('identifies 2-series Mastercard', () => {
    assert.equal(detectBrand('2223003122003222'), 'mastercard');
  });

  it('falls back to unknown', () => {
    assert.equal(detectBrand('6011111111111117'), 'unknown');
    assert.equal(detectBrand(''), 'unknown');
  });
});

describe('isValidCardNumber', () => {
  it('accepts valid numbers with or without spacing', () => {
    assert.equal(isValidCardNumber('4242 4242 4242 4242'), true);
    assert.equal(isValidCardNumber('4242424242424242'), true);
  });

  it('accepts a 15 digit Amex, which a flat 16 digit rule would reject', () => {
    assert.equal(isValidCardNumber('3782 822463 10005'), true);
  });

  it('enforces the length the brand actually uses', () => {
    assert.equal(isValidCardNumber('424242424242424'), false);
    assert.equal(isValidCardNumber('3782822463100051'), false);
  });

  it('rejects empty and non-numeric input', () => {
    assert.equal(isValidCardNumber(''), false);
    assert.equal(isValidCardNumber('abcd'), false);
  });
});

describe('formatCardNumber', () => {
  it('groups 4-4-4-4 for most brands', () => {
    assert.equal(formatCardNumber('4242424242424242'), '4242 4242 4242 4242');
  });

  it('groups 4-6-5 for Amex, as printed on the card', () => {
    assert.equal(formatCardNumber('378282246310005'), '3782 822463 10005');
  });

  it('formats partial input while typing', () => {
    assert.equal(formatCardNumber('42424'), '4242 4');
  });

  it('is stable when given already formatted input', () => {
    assert.equal(formatCardNumber('4242 4242'), '4242 4242');
  });
});

describe('formatExpiry', () => {
  it('inserts the slash after two digits', () => {
    assert.equal(formatExpiry('1'), '1');
    assert.equal(formatExpiry('12'), '12');
    assert.equal(formatExpiry('1227'), '12/27');
  });

  it('ignores anything past four digits', () => {
    assert.equal(formatExpiry('122799'), '12/27');
  });
});

describe('parseExpiry', () => {
  it('parses MM/YY into a month and full year', () => {
    assert.deepEqual(parseExpiry('12/27'), { month: 12, year: 2027 });
  });

  it('rejects impossible months', () => {
    assert.equal(parseExpiry('13/27'), null);
    assert.equal(parseExpiry('00/27'), null);
  });

  it('rejects malformed input', () => {
    assert.equal(parseExpiry('ab/cd'), null);
    assert.equal(parseExpiry(''), null);
  });
});

describe('isNotExpired', () => {
  const now = new Date(2026, 10, 29); // 29 November 2026

  it('treats a card as valid through the end of its expiry month', () => {
    assert.equal(isNotExpired({ month: 11, year: 2026 }, now), true);
  });

  it('accepts a future month', () => {
    assert.equal(isNotExpired({ month: 12, year: 2026 }, now), true);
  });

  it('rejects a past month', () => {
    assert.equal(isNotExpired({ month: 10, year: 2026 }, now), false);
  });
});

describe('isBefore', () => {
  it('orders by year then month', () => {
    assert.equal(isBefore({ month: 1, year: 2024 }, { month: 12, year: 2027 }), true);
    assert.equal(isBefore({ month: 12, year: 2028 }, { month: 12, year: 2027 }), false);
  });

  it('treats the same month as not before', () => {
    assert.equal(isBefore({ month: 12, year: 2027 }, { month: 12, year: 2027 }), false);
  });
});

describe('isValidCvv', () => {
  it('expects four digits for Amex and three otherwise', () => {
    assert.equal(expectedCvvLength('amex'), 4);
    assert.equal(expectedCvvLength('visa'), 3);
  });

  it('accepts the right length for the brand', () => {
    assert.equal(isValidCvv('123', 'visa'), true);
    assert.equal(isValidCvv('1234', 'amex'), true);
  });

  it('rejects the wrong length for the brand', () => {
    assert.equal(isValidCvv('1234', 'visa'), false);
    assert.equal(isValidCvv('123', 'amex'), false);
  });

  it('rejects non-digits', () => {
    assert.equal(isValidCvv('abc', 'visa'), false);
    assert.equal(isValidCvv('', 'visa'), false);
  });
});
