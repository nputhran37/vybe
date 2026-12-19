"use client";

import React from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { Download } from "lucide-react";
import { formatDate, formatDateTime, formatINR } from "@/lib/format";
import { useHasHydrated, useVybeStore } from "@/store/useStore";
import { PageShell } from "@/components/layout/PageShell";
import { Button } from "@/components/ui/button";

export function SuccessClient() {
  const router = useRouter();
  const hydrated = useHasHydrated();
  const order = useVybeStore((s) => s.lastOrder);
  const clearBagAndSession = useVybeStore((s) => s.clearBagAndSession);
  const showToast = useVybeStore((s) => s.showToast);

  const handleContinueShopping = () => {
    clearBagAndSession();
    router.push("/shop");
  };

  const handleDownloadReceipt = () => {
    if (!order) return;
    const lines = [
      "========================================",
      "VYBE — Wear your frequency",
      "ORDER RECEIPT (MOCKED)",
      "========================================",
      `Order ID:        ${order.orderId}`,
      `Placed on:       ${formatDateTime(order.createdAt)}`,
      `Payment method:  ${order.payment.label}`,
      `Est. delivery:   ${formatDate(order.estimatedDelivery)}`,
      `Delivery slot:   ${order.deliverySlot}`,
      "",
      "DELIVERY ADDRESS",
      `${order.address.fullName} [${order.address.tag}]`,
      order.address.line1,
      order.address.line2 ?? "",
      `${order.address.city}, ${order.address.state} ${order.address.pincode}`,
      "",
      "ITEMS",
      ...order.items.map(
        (i) =>
          `- ${i.name} (${i.variantLabel}) x${i.quantity}   ${formatINR(i.price * i.quantity)}`
      ),
      "",
      "----------------------------------------",
      `Total MRP:       ${formatINR(order.breakdown.totalMrp)}`,
      `Product discount: -${formatINR(order.breakdown.productDiscount)}`,
      order.appliedCouponCode
        ? `Coupon (${order.appliedCouponCode}): -${formatINR(order.breakdown.couponDiscount)}`
        : "",
      `Delivery:        ${order.breakdown.deliveryFee === 0 ? "Free" : formatINR(order.breakdown.deliveryFee)}`,
      `AMOUNT PAID:     ${formatINR(order.breakdown.amountPayable)}`,
      "========================================",
      "Thank you for shopping with VYBE.",
    ].filter((line) => line !== "");

    const blob = new Blob([lines.join("\n")], {
      type: "text/plain;charset=utf-8",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `VYBE-Receipt-${order.orderId}.txt`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    showToast("Receipt downloaded");
  };

  return (
    <PageShell screen="success">
      <div className="mx-auto max-w-[580px] px-[clamp(16px,4vw,40px)] py-14 pb-20 text-center">
        {!hydrated ? (
          <div className="space-y-4">
            <div className="mx-auto h-16 w-16 rounded-full vybe-skel" />
            <div className="mx-auto h-6 w-2/3 vybe-skel" />
            <div className="h-44 vybe-skel" />
          </div>
        ) : !order ? (
          <div className="py-16 text-slate">
            <h1 className="text-[1.5rem] font-semibold text-ink mb-2">
              No order to show
            </h1>
            <p className="text-[0.95rem] max-w-[38ch] mx-auto">
              Complete checkout to see your order confirmation here.
            </p>
            <Link href="/shop" className="inline-block mt-6">
              <Button>back to shop</Button>
            </Link>
          </div>
        ) : (
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35, ease: "easeOut" }}
          >
            <svg
              className="vybe-tick mx-auto mb-6 h-[74px] w-[74px]"
              viewBox="0 0 80 80"
              aria-hidden="true"
            >
              <circle cx="40" cy="40" r="35" />
              <path d="M24 41l11 11 21-23" />
            </svg>

            <p className="font-mono text-[0.68rem] uppercase tracking-[0.14em] text-slate mb-1.5">
              Order confirmed
            </p>
            <h1 className="text-[1.9rem] font-semibold text-ink mb-1.5">
              Your order is confirmed
            </h1>
            <p className="text-[0.95rem] text-slate mb-8">
              We&apos;ve sent the details to your email too.
            </p>

            {/* Order details ledger */}
            <div className="border border-taupe bg-cream/90 px-5 py-4 text-left mb-6">
              <div className="flex justify-between py-2 text-[0.86rem] border-b border-dashed border-taupe">
                <span className="text-slate">Order ID</span>
                <span className="font-mono font-bold text-ink">
                  {order.orderId}
                </span>
              </div>
              <div className="flex justify-between py-2 text-[0.86rem] border-b border-dashed border-taupe">
                <span className="text-slate">Amount paid</span>
                <span className="font-semibold text-ink">
                  {formatINR(order.breakdown.amountPayable)}
                </span>
              </div>
              <div className="flex justify-between gap-4 py-2 text-[0.86rem] border-b border-dashed border-taupe">
                <span className="text-slate shrink-0">Payment method</span>
                <span className="text-right text-ink">{order.payment.label}</span>
              </div>
              <div className="flex justify-between gap-4 py-2 text-[0.86rem] border-b border-dashed border-taupe">
                <span className="text-slate shrink-0">Delivering to</span>
                <span className="text-right text-ink">
                  {order.address.city}, {order.address.pincode}
                </span>
              </div>
              <div className="flex justify-between gap-4 py-2 text-[0.86rem]">
                <span className="text-slate shrink-0">Placed on</span>
                <span className="text-right text-ink">
                  {formatDateTime(order.createdAt)}
                </span>
              </div>
            </div>

            {/* Items summary */}
            <div className="text-left mb-6">
              <h2 className="text-[0.78rem] italic text-slate mb-2">
                Items in this order ({order.breakdown.itemCount})
              </h2>
              <div className="divide-y divide-sand border-y border-taupe/70">
                {order.items.map((item) => (
                  <div
                    key={item.key}
                    className="flex items-center justify-between gap-3 py-2.5 text-[0.86rem]"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="relative h-11 w-9 bg-sand shrink-0 overflow-hidden">
                        <Image
                          src={item.image}
                          alt={item.name}
                          fill
                          sizes="36px"
                          className="object-cover"
                        />
                      </div>
                      <span className="truncate text-ink">
                        {item.name}{" "}
                        <span className="text-slate">
                          · {item.variantLabel} × {item.quantity}
                        </span>
                      </span>
                    </div>
                    <span className="font-medium text-ink shrink-0">
                      {formatINR(item.price * item.quantity)}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            <p className="text-[0.88rem] text-slate mb-7">
              Estimated delivery by{" "}
              <strong className="text-ink font-semibold">
                {formatDate(order.estimatedDelivery)}
              </strong>
            </p>

            <div className="flex flex-wrap items-center justify-center gap-3.5">
              <Button onClick={handleContinueShopping}>
                continue shopping
              </Button>
              <Button variant="outline" onClick={handleDownloadReceipt}>
                <Download className="h-4 w-4" />
                download receipt
              </Button>
            </div>
          </motion.div>
        )}
      </div>
    </PageShell>
  );
}
