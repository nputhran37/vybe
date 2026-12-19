"use client";

import React, { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { Heart, Minus, Plus, Trash2 } from "lucide-react";
import { findProductById } from "@/data/catalog";
import { formatINR } from "@/lib/format";
import { calculatePriceBreakdown } from "@/lib/pricing";
import {
  getAppliedCoupon,
  useHasHydrated,
  useVybeStore,
} from "@/store/useStore";
import { PageShell } from "@/components/layout/PageShell";
import { OrderSummary } from "@/components/shared/OrderSummary";
import { SilkTransition } from "@/components/bag/SilkTransition";
import { Button } from "@/components/ui/button";

export function BagClient() {
  const router = useRouter();
  const [enteringCheckout, setEnteringCheckout] = useState(false);
  const hydrated = useHasHydrated();
  const bag = useVybeStore((s) => s.bag);
  const appliedCouponCode = useVybeStore((s) => s.appliedCouponCode);
  const updateQuantity = useVybeStore((s) => s.updateQuantity);
  const removeFromBag = useVybeStore((s) => s.removeFromBag);
  const changeItemVariant = useVybeStore((s) => s.changeItemVariant);
  const moveToWishlist = useVybeStore((s) => s.moveToWishlist);
  const removeCoupon = useVybeStore((s) => s.removeCoupon);

  const appliedCoupon = getAppliedCoupon(appliedCouponCode);
  const breakdown = calculatePriceBreakdown(bag, appliedCoupon);

  const handleProceedToCheckout = () => {
    if (enteringCheckout) return;
    setEnteringCheckout(true);
    window.setTimeout(() => {
      router.push("/checkout");
    }, 640);
  };

  return (
    <PageShell screen="bag">
      <div className="mx-auto max-w-[1180px] px-[clamp(16px,4vw,40px)]">
        {!hydrated ? (
          <div className="py-12 grid grid-cols-1 lg:grid-cols-[1.5fr_1fr] gap-8">
            <div className="space-y-4">
              <div className="h-28 vybe-skel" />
              <div className="h-28 vybe-skel" />
            </div>
            <div className="h-72 vybe-skel" />
          </div>
        ) : bag.length === 0 ? (
          <div className="px-5 py-24 text-center text-slate">
            <h1 className="text-[1.6rem] font-semibold text-ink mb-2">
              Your bag is empty
            </h1>
            <p className="text-[0.95rem] max-w-[38ch] mx-auto">
              Pieces you add will sit here, ready to become an outfit.
            </p>
            <Link href="/shop" className="inline-block mt-6">
              <Button>start shopping</Button>
            </Link>
          </div>
        ) : (
          <div className="pt-8 pb-16">
            <div className="mb-6 flex flex-wrap items-baseline justify-between gap-2 border-b border-taupe pb-3">
              <h1 className="text-[1.6rem] font-semibold text-ink">Your bag</h1>
              <span className="font-mono text-[0.76rem] text-slate">
                {breakdown.itemCount} item{breakdown.itemCount === 1 ? "" : "s"}
              </span>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-[1.5fr_1fr] gap-8 lg:gap-10 items-start">
              <div>
                <AnimatePresence initial={false}>
                  {bag.map((item) => {
                    const product = findProductById(item.productId);
                    const variants = product?.variants ?? [
                      { id: item.variantId, label: item.variantLabel },
                    ];

                    return (
                      <motion.div
                        key={item.key}
                        layout
                        initial={{ opacity: 0, y: 6 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, height: 0, marginBottom: 0 }}
                        transition={{ duration: 0.2 }}
                        className="grid grid-cols-[80px_1fr_auto] gap-3.5 sm:gap-4 border-b border-taupe py-4 items-start"
                      >
                        <div className="relative aspect-[4/5] w-20 overflow-hidden bg-cream border border-taupe/40">
                          <Image
                            src={item.image}
                            alt={`${item.brand} ${item.name}`}
                            fill
                            sizes="80px"
                            className="object-cover"
                          />
                        </div>

                        <div className="min-w-0">
                          <div className="text-[0.98rem] font-medium text-ink leading-snug">
                            {item.name}
                          </div>
                          <div className="text-[0.78rem] italic text-slate mt-0.5 mb-2.5">
                            {item.brand}
                          </div>

                          <div className="flex flex-wrap items-center gap-3">
                            <label className="inline-flex items-center gap-1.5 text-[0.76rem] text-slate">
                              <span>Variant</span>
                              <select
                                value={item.variantId}
                                onChange={(e) =>
                                  changeItemVariant(item.key, e.target.value)
                                }
                                aria-label={`Change variant for ${item.name}`}
                                className="border border-taupe bg-cream px-2 py-1 text-[0.8rem] text-ink focus:border-ink focus:outline-none cursor-pointer min-h-[32px]"
                              >
                                {variants.map((v) => (
                                  <option key={v.id} value={v.id}>
                                    {v.label}
                                  </option>
                                ))}
                              </select>
                            </label>

                            <div className="inline-flex items-center border border-ink bg-cream min-h-[32px]">
                              <button
                                type="button"
                                onClick={() => updateQuantity(item.key, -1)}
                                aria-label={`Decrease quantity of ${item.name}`}
                                className="flex h-8 w-8 items-center justify-center text-ink hover:bg-sand/70 cursor-pointer"
                              >
                                <Minus className="h-3.5 w-3.5" />
                              </button>
                              <span className="min-w-[28px] text-center text-[0.84rem] font-medium">
                                {item.quantity}
                              </span>
                              <button
                                type="button"
                                onClick={() => updateQuantity(item.key, 1)}
                                aria-label={`Increase quantity of ${item.name}`}
                                className="flex h-8 w-8 items-center justify-center text-ink hover:bg-sand/70 cursor-pointer"
                              >
                                <Plus className="h-3.5 w-3.5" />
                              </button>
                            </div>
                          </div>

                          <div className="mt-2.5 flex flex-wrap items-center gap-4">
                            <button
                              type="button"
                              onClick={() => removeFromBag(item.key)}
                              className="inline-flex items-center gap-1 text-[0.76rem] text-slate underline underline-offset-2 hover:text-error cursor-pointer"
                            >
                              <Trash2 className="h-3 w-3" />
                              remove
                            </button>
                            <button
                              type="button"
                              onClick={() => moveToWishlist(item.key)}
                              className="inline-flex items-center gap-1 text-[0.76rem] text-slate underline underline-offset-2 hover:text-ink cursor-pointer"
                            >
                              <Heart className="h-3 w-3" />
                              move to wishlist
                            </button>
                          </div>
                        </div>

                        <div className="text-right">
                          <div className="text-[0.98rem] font-semibold text-ink">
                            {formatINR(item.price * item.quantity)}
                          </div>
                          {item.mrp > item.price ? (
                            <div className="text-[0.78rem] text-slate line-through mt-0.5">
                              {formatINR(item.mrp * item.quantity)}
                            </div>
                          ) : null}
                        </div>
                      </motion.div>
                    );
                  })}
                </AnimatePresence>

                <div className="mt-5">
                  <Link
                    href="/shop"
                    className="text-[0.84rem] text-ink underline underline-offset-2 hover:text-slate"
                  >
                    ← continue browsing pieces
                  </Link>
                </div>
              </div>

              <aside className="lg:sticky lg:top-24">
                <OrderSummary
                  breakdown={breakdown}
                  appliedCoupon={appliedCoupon}
                  onRemoveCoupon={removeCoupon}
                  showCouponLink
                  showDeliveryHint
                  showSavings
                  action={
                    <Button
                      size="lg"
                      onClick={handleProceedToCheckout}
                      disabled={enteringCheckout}
                      className="w-full text-[0.94rem] font-medium"
                    >
                      proceed to checkout
                    </Button>
                  }
                />
              </aside>
            </div>
          </div>
        )}
      </div>
      <SilkTransition active={enteringCheckout} />
    </PageShell>
  );
}
