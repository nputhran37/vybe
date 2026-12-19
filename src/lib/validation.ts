import type { CardNetwork } from "@/types/store";

/**
 * Strips all non-digit characters.
 */
export function digitsOnly(value: string): string {
  return value.replace(/\D/g, "");
}

/**
 * Validates a standard UPI ID (e.g. name@okicici, user.123@ybl, fail@upi).
 */
export function isValidUpiId(upiId: string): boolean {
  const trimmed = upiId.trim();
  return /^[a-zA-Z0-9._-]{2,256}@[a-zA-Z]{2,64}$/.test(trimmed);
}

/**
 * Formats card digits grouped in fours: "4242 4242 4242 4242".
 */
export function formatCardNumber(value: string): string {
  const digits = digitsOnly(value).slice(0, 16);
  return digits.replace(/(\d{4})(?=\d)/g, "$1 ").trim();
}

/**
 * Detects Visa, Mastercard, or RuPay from card number prefix.
 */
export function detectCardNetwork(value: string): CardNetwork {
  const digits = digitsOnly(value);
  if (!digits) return "unknown";

  if (/^4/.test(digits)) {
    return "visa";
  }

  // RuPay ranges: 60, 65, 81, 82, 508, 353, 356
  if (/^(60|65|81|82|508|353|356)/.test(digits)) {
    return "rupay";
  }

  // Mastercard: 51-55 or 2221-2720
  if (/^5[1-5]/.test(digits)) {
    return "mastercard";
  }
  if (digits.length >= 4) {
    const firstFour = Number(digits.slice(0, 4));
    if (firstFour >= 2221 && firstFour <= 2720) {
      return "mastercard";
    }
  }

  return "unknown";
}

/**
 * Luhn checksum validation for mock card numbers.
 */
export function passesLuhnCheck(value: string): boolean {
  const digits = digitsOnly(value);
  if (digits.length < 13 || digits.length > 16) return false;

  let sum = 0;
  let shouldDouble = false;
  for (let i = digits.length - 1; i >= 0; i -= 1) {
    let digit = Number(digits[i]);
    if (shouldDouble) {
      digit *= 2;
      if (digit > 9) digit -= 9;
    }
    sum += digit;
    shouldDouble = !shouldDouble;
  }
  return sum % 10 === 0;
}

/**
 * Formats expiry input into MM/YY.
 */
export function formatCardExpiry(value: string): string {
  const digits = digitsOnly(value).slice(0, 4);
  if (digits.length <= 2) return digits;
  return `${digits.slice(0, 2)}/${digits.slice(2)}`;
}

/**
 * Validates MM/YY expiry is a valid month and not in the past.
 */
export function validateCardExpiry(
  expiry: string,
  now: Date = new Date()
): { valid: boolean; error?: string } {
  const match = /^(\d{2})\/(\d{2})$/.exec(expiry.trim());
  if (!match) {
    return { valid: false, error: "Enter expiry as MM/YY." };
  }

  const month = Number(match[1]);
  const year = 2000 + Number(match[2]);
  if (month < 1 || month > 12) {
    return { valid: false, error: "Month must be between 01 and 12." };
  }

  const currentYear = now.getFullYear();
  const currentMonth = now.getMonth() + 1;
  if (year < currentYear || (year === currentYear && month < currentMonth)) {
    return { valid: false, error: "Card has expired." };
  }

  return { valid: true };
}

export function validateCardCvv(cvv: string): boolean {
  const digits = digitsOnly(cvv);
  return digits.length === 3 || digits.length === 4;
}

export function validateCardName(name: string): boolean {
  return name.trim().length >= 2;
}

export function isValidIndianPhone(phone: string): boolean {
  const digits = digitsOnly(phone);
  return /^[6-9]\d{9}$/.test(digits);
}

export function isValidIndianPincode(pincode: string): boolean {
  const digits = digitsOnly(pincode);
  return /^[1-9]\d{5}$/.test(digits);
}

export function maskCardLast4(cardNumber: string): string {
  const digits = digitsOnly(cardNumber);
  return digits.slice(-4);
}
