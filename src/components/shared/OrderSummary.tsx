"use client";

import React from "react";
import Link from "next/link";
import type { Coupon, PriceBreakdown } from "@/types/store";
import { formatINR } from "@/lib/format";
import { cn } from "@/lib/utils";

interface OrderSummaryProps {
  breakdown: PriceBreakdown;
  appliedCoupon: Coupon | null;
  onRemoveCoupon?: () => void;
  showCouponLink?: boolean;
  showDeliveryHint?: boolean;
  showSavings?: boolean;
  action?: React.ReactNode;
  className?: string;
}

export function OrderSummary({
  breakdown,
  appliedCoupon,
  onRemoveCoupon,
  showCouponLink = false,
  showDeliveryHint = true,
  showSavings = true,
  action,
  className,
}: OrderSummaryProps) {
  const freeProgressPct = Math.min(
    100,
    Math.round(
      ((breakdown.subtotal - breakdown.couponDiscount) /
        (breakdown.freeDeliveryThreshold + 1)) *
        100
    )
  );

  return (
    <div className={cn("space-y-3.5", className)}>
      {showCouponLink ? (
        <div className="flex items-center justify-between border border-dashed border-taupe bg-cream px-3.5 py-2.5 text-[0.86rem] text-ink">
          {appliedCoupon ? (
            <>
              <span>
                Applied:{" "}
                <strong className="font-mono text-[0.82rem]">
                  {appliedCoupon.code}
                </strong>
                {breakdown.shippingWaivedByCoupon ? (
                  <span className="ml-1.5 text-[0.76rem] text-slate">
                    (free delivery)
                  </span>
                ) : breakdown.couponDiscount > 0 ? (
                  <span className="ml-1.5 text-[0.76rem] text-slate">
                    (−{formatINR(breakdown.couponDiscount)})
                  </span>
                ) : null}
              </span>
              {onRemoveCoupon ? (
                <button
                  type="button"
                  onClick={onRemoveCoupon}
                  className="text-[0.78rem] text-slate underline underline-offset-2 hover:text-ink cursor-pointer"
                >
                  remove
                </button>
              ) : null}
            </>
          ) : (
            <>
              <span>Have a coupon?</span>
              <Link
                href="/coupons"
                className="text-[0.8rem] text-ink underline underline-offset-2 hover:text-slate"
              >
                view offers
              </Link>
            </>
          )}
        </div>
      ) : null}

      <div className="border border-taupe bg-cream p-5 text-ink">
        <h2 className="mb-3.5 text-[1.05rem] font-semibold">Order summary</h2>

        <div className="divide-y divide-dashed divide-taupe">
          <div className="flex justify-between py-2 text-[0.9rem]">
            <span>Total MRP</span>
            <span>{formatINR(breakdown.totalMrp)}</span>
          </div>
          <div className="flex justify-between py-2 text-[0.9rem]">
            <span>Discount on MRP</span>
            <span className="text-ink">
              −{formatINR(breakdown.productDiscount)}
            </span>
          </div>
          {appliedCoupon ? (
            <div className="flex justify-between py-2 text-[0.9rem]">
              <span>
                Coupon{" "}
                <span className="font-mono text-[0.78rem]">
                  ({appliedCoupon.code})
                </span>
              </span>
              <span>
                {breakdown.shippingWaivedByCoupon
                  ? "Free delivery"
                  : breakdown.couponDiscount > 0
                    ? `−${formatINR(breakdown.couponDiscount)}`
                    : "Not eligible"}
              </span>
            </div>
          ) : null}
          <div className="flex justify-between py-2 text-[0.9rem]">
            <span>Delivery</span>
            <span>
              {breakdown.deliveryFee === 0
                ? "Free"
                : formatINR(breakdown.deliveryFee)}
            </span>
          </div>
        </div>

        <div className="mt-1 flex justify-between border-t border-ink pt-3 text-[1.1rem] font-bold">
          <span>Amount payable</span>
          <span>{formatINR(breakdown.amountPayable)}</span>
        </div>

        {showDeliveryHint && breakdown.amountToFreeDelivery > 0 ? (
          <div className="mt-3">
            <p className="text-[0.78rem] text-slate mb-1.5">
              Add <strong className="text-ink">{formatINR(breakdown.amountToFreeDelivery)}</strong>{" "}
              more for free delivery.
            </p>
            <div className="h-1 w-full bg-sand overflow-hidden">
              <div
                className="h-full bg-ink transition-all duration-300"
                style={{ width: `${Math.max(4, freeProgressPct)}%` }}
              />
            </div>
          </div>
        ) : showDeliveryHint && breakdown.isFreeDelivery ? (
          <p className="mt-3 text-[0.78rem] text-slate">
            {breakdown.shippingWaivedByCoupon
              ? "Delivery fee waived with FREESHIP."
              : "You unlocked free delivery on this order."}
          </p>
        ) : null}

        {showSavings && breakdown.totalSavings > 0 ? (
          <div className="mt-3.5 bg-sand px-3 py-2.5 text-[0.84rem] text-ink">
            You&apos;re saving{" "}
            <strong>{formatINR(breakdown.totalSavings)}</strong> on this order.
          </div>
        ) : null}

        {action ? <div className="mt-4">{action}</div> : null}
      </div>
    </div>
  );
}
