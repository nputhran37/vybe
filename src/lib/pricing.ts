import type {
  CartItem,
  Coupon,
  CouponEvaluation,
  PriceBreakdown,
} from "@/types/store";
import { formatINR } from "./format";

export const FREE_DELIVERY_THRESHOLD = 999;
export const STANDARD_DELIVERY_FEE = 49;
export const COD_MAX_ORDER_AMOUNT = 5000;

/**
 * Checks whether a coupon's expiry date has passed.
 * Compares against end-of-day UTC for the given YYYY-MM-DD / ISO string.
 */
export function isCouponExpired(coupon: Coupon, now: Date = new Date()): boolean {
  const raw = coupon.expiresAt;
  const expiryDate = raw.length === 10 ? new Date(`${raw}T23:59:59.999Z`) : new Date(raw);
  if (Number.isNaN(expiryDate.getTime())) return false;
  return now.getTime() > expiryDate.getTime();
}

/**
 * Computes discount amount for an eligible coupon against the given subtotal.
 * Never exceeds the subtotal itself.
 */
export function calculateCouponDiscount(
  coupon: Coupon,
  subtotal: number,
  now: Date = new Date()
): number {
  if (subtotal <= 0 || isCouponExpired(coupon, now) || subtotal < coupon.minOrder) {
    return 0;
  }

  let rawDiscount = 0;
  if (coupon.type === "flat") {
    rawDiscount = coupon.value;
  } else {
    rawDiscount = Math.round((subtotal * coupon.value) / 100);
    if (typeof coupon.maxDiscount === "number") {
      rawDiscount = Math.min(rawDiscount, coupon.maxDiscount);
    }
  }

  return Math.max(0, Math.min(Math.round(rawDiscount), subtotal));
}

/**
 * Evaluates all coupons against the current bag subtotal and marks the best eligible offer.
 */
export function evaluateCoupons(
  coupons: Coupon[],
  subtotal: number,
  now: Date = new Date()
): CouponEvaluation[] {
  const evaluated = coupons.map((coupon): CouponEvaluation => {
    const expired = isCouponExpired(coupon, now);
    const amountToUnlock = Math.max(0, Math.ceil(coupon.minOrder - subtotal));
    const eligible = !expired && amountToUnlock === 0 && subtotal > 0;
    const discountAmount = eligible ? calculateCouponDiscount(coupon, subtotal, now) : 0;

    let reason: string | null = null;
    if (expired) {
      reason = "This coupon has expired";
    } else if (subtotal <= 0) {
      reason = `Add items worth ${formatINR(coupon.minOrder)} to unlock`;
    } else if (amountToUnlock > 0) {
      reason = `Add ${formatINR(amountToUnlock)} more to unlock`;
    }

    return {
      coupon,
      eligible,
      expired,
      discountAmount,
      amountToUnlock,
      reason,
      isBestOffer: false,
    };
  });

  let bestIndex = -1;
  let bestSavings = 0;
  evaluated.forEach((entry, idx) => {
    if (entry.eligible && entry.discountAmount > bestSavings) {
      bestSavings = entry.discountAmount;
      bestIndex = idx;
    }
  });

  if (bestIndex >= 0) {
    evaluated[bestIndex] = { ...evaluated[bestIndex], isBestOffer: true };
  }

  return evaluated;
}

/**
 * Validates a manual coupon code entry and returns a clear error or discount.
 */
export function validateCouponCode(
  code: string,
  coupons: Coupon[],
  subtotal: number,
  now: Date = new Date()
):
  | { ok: true; coupon: Coupon; discountAmount: number }
  | { ok: false; error: string } {
  const normalized = code.trim().toUpperCase();
  if (!normalized) {
    return { ok: false, error: "Please enter a coupon code." };
  }

  const coupon = coupons.find((c) => c.code.toUpperCase() === normalized);
  if (!coupon) {
    return {
      ok: false,
      error: `"${normalized}" is not a valid coupon code. Check the spelling and try again.`,
    };
  }

  if (isCouponExpired(coupon, now)) {
    return { ok: false, error: `${coupon.code} has expired.` };
  }

  if (subtotal <= 0) {
    return {
      ok: false,
      error: "Add items to your bag before applying a coupon.",
    };
  }

  if (subtotal < coupon.minOrder) {
    const remaining = Math.ceil(coupon.minOrder - subtotal);
    return {
      ok: false,
      error: `Add ${formatINR(remaining)} more to unlock ${coupon.code} (min. order ${formatINR(coupon.minOrder)}).`,
    };
  }

  const discountAmount = calculateCouponDiscount(coupon, subtotal, now);
  return { ok: true, coupon, discountAmount };
}

/**
 * Single source of truth for bag, coupon, checkout, and success totals.
 * Free delivery is strictly above ₹999 (i.e., ₹1,000+ is free, ₹999 or less pays ₹49).
 */
export function calculatePriceBreakdown(
  items: CartItem[],
  appliedCoupon: Coupon | null,
  now: Date = new Date()
): PriceBreakdown {
  const itemCount = items.reduce((sum, item) => sum + item.quantity, 0);
  const totalMrp = items.reduce((sum, item) => sum + item.mrp * item.quantity, 0);
  const subtotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const productDiscount = Math.max(0, totalMrp - subtotal);

  const couponDiscount = appliedCoupon
    ? calculateCouponDiscount(appliedCoupon, subtotal, now)
    : 0;

  const afterCoupon = Math.max(0, subtotal - couponDiscount);
  const hasItems = itemCount > 0;
  const isFreeDelivery = hasItems && afterCoupon > FREE_DELIVERY_THRESHOLD;
  const deliveryFee = !hasItems ? 0 : isFreeDelivery ? 0 : STANDARD_DELIVERY_FEE;
  const amountToFreeDelivery =
    !hasItems || isFreeDelivery
      ? 0
      : Math.max(0, FREE_DELIVERY_THRESHOLD - afterCoupon + 1);

  const amountPayable = afterCoupon + deliveryFee;
  const totalSavings = productDiscount + couponDiscount + (isFreeDelivery ? STANDARD_DELIVERY_FEE : 0);
  const codEligible = hasItems && amountPayable < COD_MAX_ORDER_AMOUNT;

  return {
    itemCount,
    totalMrp,
    productDiscount,
    subtotal,
    couponDiscount,
    deliveryFee,
    freeDeliveryThreshold: FREE_DELIVERY_THRESHOLD,
    amountToFreeDelivery,
    isFreeDelivery,
    amountPayable,
    totalSavings,
    codEligible,
  };
}
