export interface ProductVariant {
  id: string;
  label: string;
  /** Optional swatch hex if variant represents a colour. */
  colorHex?: string;
  /** Optional attribute type, e.g. "size", "color", "flavor", "edition". */
  type?: "size" | "color" | "style" | "pack";
  /** Optional stock indicator (default true). */
  inStock?: boolean;
  /** Optional price override if a specific variant costs differently. */
  priceDelta?: number;
}

export interface Product {
  id: string;
  slug: string;
  brand: string;
  name: string;
  category: string;
  description: string;
  price: number;
  mrp: number;
  image: string;
  secondaryImage?: string;
  rating?: number;
  ratingCount?: number;
  badge?: string;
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
  image: string;
  price: number;
  mrp: number;
  quantity: number;
}

export type CouponType = "flat" | "percentage";

export interface Coupon {
  code: string;
  title: string;
  description: string;
  type: CouponType;
  /** Flat INR discount when type === "flat", percentage (0-100) when type === "percentage". */
  value: number;
  /** Maximum INR discount cap for percentage coupons. */
  maxDiscount?: number;
  /** Minimum bag subtotal (after product discount, before delivery fee) to unlock. */
  minOrder: number;
  /** ISO date string, e.g. "2027-03-31". */
  expiresAt: string;
  terms: string[];
}

export interface CouponEvaluation {
  coupon: Coupon;
  eligible: boolean;
  expired: boolean;
  discountAmount: number;
  /** Remaining INR needed to unlock when below minOrder. */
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

export interface PaymentSummary {
  method: PaymentMethodType;
  /** Human-readable label shown on the success screen, e.g. "UPI · ananya@okicici" or "Visa •••• 4242". */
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
  deliverySlot?: string;
  items: CartItem[];
  address: Address;
  appliedCouponCode: string | null;
  breakdown: PriceBreakdown;
  payment: PaymentSummary;
  status: "confirmed" | "failed";
  failureReason?: string;
}
