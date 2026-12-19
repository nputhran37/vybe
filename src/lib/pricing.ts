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
 */
export function isCouponExpired(coupon: Coupon, now: Date = new Date()): boolean {
  const raw = coupon.expiresAt;
  const expiryDate =
    raw.length === 10 ? new Date(`${raw}T23:59:59.999Z`) : new Date(raw);
  if (Number.isNaN(expiryDate.getTime())) return false;
  return now.getTime() > expiryDate.getTime();
}

/**
 * Computes eligible subtotal considering any excluded categories on the coupon.
 */
function getEligibleSubtotal(coupon: Coupon, items: CartItem[]): number {
  if (!coupon.excludedCategories?.length) {
    return items.reduce((sum, item) => sum + item.price * item.quantity, 0);
  }
  const excluded = new Set(
    coupon.excludedCategories.map((c) => c.toLowerCase())
  );
  return items
    .filter((item) => !excluded.has(item.category.toLowerCase()))
    .reduce((sum, item) => sum + item.price * item.quantity, 0);
}

/**
 * Computes item-level coupon discount for an eligible coupon.
 * Note: "freeship" coupons waive delivery instead of lowering the item subtotal.
 */
export function calculateCouponDiscount(
  coupon: Coupon,
  subtotal: number,
  items?: CartItem[],
  now: Date = new Date()
): number {
  if (coupon.type === "freeship") return 0;
  if (subtotal <= 0 || isCouponExpired(coupon, now)) return 0;

  const eligibleSubtotal = items
    ? getEligibleSubtotal(coupon, items)
    : subtotal;

  if (eligibleSubtotal <= 0 || eligibleSubtotal < coupon.minOrder) return 0;

  let rawDiscount = 0;
  if (coupon.type === "flat") {
    rawDiscount = coupon.value;
  } else {
    rawDiscount = Math.round((eligibleSubtotal * coupon.value) / 100);
    if (typeof coupon.maxDiscount === "number") {
      rawDiscount = Math.min(rawDiscount, coupon.maxDiscount);
    }
  }

  return Math.max(0, Math.min(Math.round(rawDiscount), eligibleSubtotal));
}

/**
 * Evaluates all coupons against the current bag items and marks the best eligible offer.
 */
export function evaluateCoupons(
  coupons: Coupon[],
  subtotal: number,
  items: CartItem[] = [],
  now: Date = new Date()
): CouponEvaluation[] {
  const evaluated = coupons.map((coupon): CouponEvaluation => {
    const expired = isCouponExpired(coupon, now);
    const hasExcludedOnly =
      Boolean(coupon.excludedCategories?.length) &&
      items.length > 0 &&
      getEligibleSubtotal(coupon, items) === 0;
    const eligibleSubtotal =
      items.length > 0 ? getEligibleSubtotal(coupon, items) : subtotal;

    const amountToUnlock = Math.max(
      0,
      Math.ceil(coupon.minOrder - eligibleSubtotal)
    );
    const eligible =
      !expired && !hasExcludedOnly && amountToUnlock === 0 && subtotal > 0;

    const discountAmount = eligible
      ? calculateCouponDiscount(coupon, subtotal, items, now)
      : 0;

    const waivesNeededDelivery =
      eligible &&
      coupon.type === "freeship" &&
      subtotal <= FREE_DELIVERY_THRESHOLD;
    const effectiveSavings = waivesNeededDelivery
      ? STANDARD_DELIVERY_FEE
      : discountAmount;

    let reason: string | null = null;
    if (expired) {
      reason = "This coupon has expired.";
    } else if (subtotal <= 0) {
      reason = `Add items worth ${formatINR(coupon.minOrder)} to unlock this offer.`;
    } else if (hasExcludedOnly) {
      reason = `Not valid on the ${coupon.excludedCategories?.join(", ")} category.`;
    } else if (amountToUnlock > 0) {
      reason = `Add ${formatINR(amountToUnlock)} more to unlock this offer.`;
    }

    return {
      coupon,
      eligible,
      expired,
      discountAmount,
      effectiveSavings,
      amountToUnlock,
      reason,
      isBestOffer: false,
    };
  });

  let bestIndex = -1;
  let bestSavings = 0;
  evaluated.forEach((entry, idx) => {
    if (entry.eligible && entry.effectiveSavings > bestSavings) {
      bestSavings = entry.effectiveSavings;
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
  items: CartItem[] = [],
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
      error: "That code doesn\u2019t match any current offer. Check the spelling and try again.",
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

  const eligibleSubtotal =
    items.length > 0 ? getEligibleSubtotal(coupon, items) : subtotal;

  if (coupon.excludedCategories?.length && eligibleSubtotal === 0) {
    return {
      ok: false,
      error: `${coupon.code} is not valid on the ${coupon.excludedCategories.join(", ")} category.`,
    };
  }

  if (eligibleSubtotal < coupon.minOrder) {
    const remaining = Math.ceil(coupon.minOrder - eligibleSubtotal);
    return {
      ok: false,
      error: `Add ${formatINR(remaining)} more to use ${coupon.code} (min. order ${formatINR(coupon.minOrder)}).`,
    };
  }

  const discountAmount = calculateCouponDiscount(coupon, subtotal, items, now);
  return { ok: true, coupon, discountAmount };
}

/**
 * Single source of truth for bag, coupon, checkout, and success totals.
 * Free delivery is strictly above ₹999 (₹1,000+ is free, ₹999 or less pays ₹49),
 * or waived by the FREESHIP coupon.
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

  const isCouponStillValid =
    appliedCoupon &&
    !isCouponExpired(appliedCoupon, now) &&
    subtotal > 0 &&
    getEligibleSubtotal(appliedCoupon, items) >= appliedCoupon.minOrder;

  const couponDiscount =
    isCouponStillValid && appliedCoupon
      ? calculateCouponDiscount(appliedCoupon, subtotal, items, now)
      : 0;

  const afterCoupon = Math.max(0, subtotal - couponDiscount);
  const hasItems = itemCount > 0;
  const qualifiesByThreshold =
    hasItems && afterCoupon > FREE_DELIVERY_THRESHOLD;
  const shippingWaivedByCoupon =
    Boolean(isCouponStillValid && appliedCoupon?.type === "freeship") &&
    hasItems &&
    !qualifiesByThreshold;

  const isFreeDelivery =
    hasItems && (qualifiesByThreshold || shippingWaivedByCoupon);
  const deliveryFee = !hasItems
    ? 0
    : isFreeDelivery
      ? 0
      : STANDARD_DELIVERY_FEE;
  const amountToFreeDelivery =
    !hasItems || isFreeDelivery
      ? 0
      : Math.max(0, FREE_DELIVERY_THRESHOLD - afterCoupon + 1);

  const amountPayable = afterCoupon + deliveryFee;
  const totalSavings =
    productDiscount +
    couponDiscount +
    (shippingWaivedByCoupon ? STANDARD_DELIVERY_FEE : 0);
  const codEligible = hasItems && amountPayable < COD_MAX_ORDER_AMOUNT;

  return {
    itemCount,
    totalMrp,
    productDiscount,
    subtotal,
    couponDiscount,
    shippingWaivedByCoupon,
    deliveryFee,
    freeDeliveryThreshold: FREE_DELIVERY_THRESHOLD,
    amountToFreeDelivery,
    isFreeDelivery,
    amountPayable,
    totalSavings,
    codEligible,
  };
}
