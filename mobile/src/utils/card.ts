/**
 * Pure helpers for card entry. No storage, no network - everything here is
 * safe to unit test and safe to call while the user is still typing.
 */

export type CardBrand = 'visa' | 'mastercard' | 'amex' | 'unknown';

export function digitsOnly(value: string): string {
  return value.replace(/\D/g, '');
}

/**
 * Luhn checksum. The Flutter form only checked for 16 digits, which accepts
 * any mistyped number of the right length and rejects every 15 digit Amex.
 */
export function passesLuhn(digits: string): boolean {
  if (digits.length < 12 || !/^\d+$/.test(digits)) {
    return false;
  }

  let sum = 0;
  let double = false;

  for (let index = digits.length - 1; index >= 0; index -= 1) {
    let value = digits.charCodeAt(index) - 48;
    if (double) {
      value *= 2;
      if (value > 9) {
        value -= 9;
      }
    }
    sum += value;
    double = !double;
  }

  return sum % 10 === 0;
}

/** Brand from the issuer identification number. */
export function detectBrand(digits: string): CardBrand {
  if (/^4/.test(digits)) {
    return 'visa';
  }
  if (/^(5[1-5]|2(2[2-9]|[3-6]\d|7[01]|720))/.test(digits)) {
    return 'mastercard';
  }
  if (/^3[47]/.test(digits)) {
    return 'amex';
  }
  return 'unknown';
}

export function brandLabel(brand: CardBrand): string {
  switch (brand) {
    case 'visa':
      return 'Visa';
    case 'mastercard':
      return 'Mastercard';
    case 'amex':
      return 'American Express';
    default:
      return 'Card';
  }
}

/** Amex is 15 digits, the brands we detect are otherwise 16. */
export function expectedLength(brand: CardBrand): number {
  return brand === 'amex' ? 15 : 16;
}

/** Amex prints its CVV as 4 digits, everyone else 3. */
export function expectedCvvLength(brand: CardBrand): number {
  return brand === 'amex' ? 4 : 3;
}

/** Groups as 4-6-5 for Amex and 4-4-4-4 otherwise, as the card is printed. */
export function formatCardNumber(value: string): string {
  const digits = digitsOnly(value);
  const brand = detectBrand(digits);
  const groups = brand === 'amex' ? [4, 6, 5] : [4, 4, 4, 4];

  const parts: string[] = [];
  let cursor = 0;

  for (const size of groups) {
    if (cursor >= digits.length) {
      break;
    }
    parts.push(digits.slice(cursor, cursor + size));
    cursor += size;
  }

  if (cursor < digits.length) {
    parts.push(digits.slice(cursor));
  }

  return parts.join(' ');
}

export function isValidCardNumber(value: string): boolean {
  const digits = digitsOnly(value);
  const brand = detectBrand(digits);

  if (brand !== 'unknown' && digits.length !== expectedLength(brand)) {
    return false;
  }
  if (brand === 'unknown' && (digits.length < 13 || digits.length > 19)) {
    return false;
  }

  return passesLuhn(digits);
}

/** Inserts the slash as the user types, so "1227" becomes "12/27". */
export function formatExpiry(value: string): string {
  const digits = digitsOnly(value).slice(0, 4);
  if (digits.length <= 2) {
    return digits;
  }
  return `${digits.slice(0, 2)}/${digits.slice(2)}`;
}

export type Expiry = { month: number; year: number };

/** Parses "MM/YY" into a month and a four digit year. */
export function parseExpiry(value: string): Expiry | null {
  const match = /^(\d{2})\s*\/?\s*(\d{2})$/.exec(value.trim());
  if (!match) {
    return null;
  }

  const month = Number(match[1]);
  const year = 2000 + Number(match[2]);

  if (month < 1 || month > 12) {
    return null;
  }

  return { month, year };
}

/** True while the card is still valid in the given month (defaults to now). */
export function isNotExpired(expiry: Expiry, now: Date = new Date()): boolean {
  const lastDayOfExpiryMonth = new Date(expiry.year, expiry.month, 0, 23, 59, 59, 999);
  return lastDayOfExpiryMonth.getTime() >= now.getTime();
}

export function isBefore(first: Expiry, second: Expiry): boolean {
  return first.year * 12 + first.month < second.year * 12 + second.month;
}

export function isValidCvv(value: string, brand: CardBrand): boolean {
  // Plain length + digit test rather than a built regex, so there is no
  // escaping to get wrong.
  return value.length === expectedCvvLength(brand) && /^\d+$/.test(value);
}

/** "•••• 4242" - the only form of a card number this app ever keeps. */
export function maskedNumber(last4: string): string {
  return `•••• ${last4}`;
}
