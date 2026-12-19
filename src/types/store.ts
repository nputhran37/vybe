export type PaletteId = "ink" | "slate" | "sand" | "taupe" | "cream";

export interface PaletteOption {
  id: PaletteId;
  hex: string;
  label: string;
}

export interface ProductVariant {
  id: string;
  label: string;
  colorHex?: string;
  type?: "size" | "color";
  inStock?: boolean;
}

export type ProductGender = "women" | "men" | "unisex";

export interface Product {
  id: string;
  slug: string;
  brand: string;
  name: string;
  category: string;
  gender: ProductGender;
  palette: PaletteId;
  description: string;
  price: number;
  mrp: number;
  image: string;
  pairs?: number;
  includes?: string;
  variants: ProductVariant[];
}

export interface CartItem {
  /** Composite key `${productId}::${variantId}` so different variants stay separate. */
  key: string;
  productId: string;
  variantId: string;
  variantLabel: string;
  brand: string;
  name: string;
  category: string;
  image: string;
  price: number;
  mrp: number;
  quantity: number;
}

export type CouponType = "flat" | "percentage" | "freeship";

export interface Coupon {
  code: string;
  title: string;
  description: string;
  type: CouponType;
  /** Flat INR discount when type === "flat", percentage (0-100) when type === "percentage", or 49 when type === "freeship". */
  value: number;
  /** Maximum INR discount cap for percentage coupons. */
  maxDiscount?: number;
  /** Minimum bag subtotal (after product discount, before delivery fee) to unlock. */
  minOrder: number;
  /** ISO date string, e.g. "2027-06-30". */
  expiresAt: string;
  /** Optional categories excluded from this coupon. */
  excludedCategories?: string[];
  terms: string[];
}

export interface CouponEvaluation {
  coupon: Coupon;
  eligible: boolean;
  expired: boolean;
  discountAmount: number;
  /** Effective INR savings (includes ₹49 delivery waiver for freeship when delivery would otherwise apply). */
  effectiveSavings: number;
  amountToUnlock: number;
  reason: string | null;
  isBestOffer: boolean;
}

export interface PriceBreakdown {
  itemCount: number;
  totalMrp: number;
  productDiscount: number;
  subtotal: number;
  couponDiscount: number;
  shippingWaivedByCoupon: boolean;
  deliveryFee: number;
  freeDeliveryThreshold: number;
  amountToFreeDelivery: number;
  isFreeDelivery: boolean;
  amountPayable: number;
  totalSavings: number;
  codEligible: boolean;
}

export interface Address {
  id: string;
  fullName: string;
  phone: string;
  line1: string;
  line2?: string;
  city: string;
  state: string;
  pincode: string;
  tag: "Home" | "Work" | "Other";
  isDefault?: boolean;
}

export type PaymentMethodType = "upi" | "card" | "netbanking" | "cod";
export type CardNetwork = "visa" | "mastercard" | "rupay" | "unknown";
export type UpiApp = "gpay" | "phonepe" | "paytm";

export interface DeliverySlot {
  id: string;
  label: string;
  detail: string;
  extraDays: number;
}

export interface SavedCard {
  id: string;
  network: Exclude<CardNetwork, "unknown">;
  last4: string;
  maskedNumber: string;
  expiry: string;
  name: string;
}

export interface PaymentSummary {
  method: PaymentMethodType;
  label: string;
  upiApp?: UpiApp;
  upiId?: string;
  cardLast4?: string;
  cardNetwork?: CardNetwork;
  bankName?: string;
}

export interface Order {
  orderId: string;
  createdAt: string;
  estimatedDelivery: string;
  deliverySlot: string;
  items: CartItem[];
  address: Address;
  appliedCouponCode: string | null;
  breakdown: PriceBreakdown;
  payment: PaymentSummary;
  status: "confirmed" | "failed";
  failureReason?: string;
}
