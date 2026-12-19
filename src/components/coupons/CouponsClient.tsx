"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ChevronDown, ChevronUp, Copy, Check } from "lucide-react";
import { COUPONS } from "@/data/coupons";
import type { CouponEvaluation } from "@/types/store";
import { formatDate, formatINR } from "@/lib/format";
import {
  calculatePriceBreakdown,
  evaluateCoupons,
  validateCouponCode,
} from "@/lib/pricing";
import {
  getAppliedCoupon,
  useHasHydrated,
  useVybeStore,
} from "@/store/useStore";
import { PageShell } from "@/components/layout/PageShell";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export function CouponsClient() {
  const router = useRouter();
  const hydrated = useHasHydrated();

  const bag = useVybeStore((s) => s.bag);
  const appliedCouponCode = useVybeStore((s) => s.appliedCouponCode);
  const applyCouponCode = useVybeStore((s) => s.applyCouponCode);
  const removeCoupon = useVybeStore((s) => s.removeCoupon);
  const showToast = useVybeStore((s) => s.showToast);

  const [codeInput, setCodeInput] = useState("");
  const [error, setError] = useState("");
  const [openTermsCode, setOpenTermsCode] = useState<string | null>(null);
  const [copiedCode, setCopiedCode] = useState<string | null>(null);

  const activeItems = useMemo(() => (hydrated ? bag : []), [bag, hydrated]);
  const appliedCoupon = getAppliedCoupon(hydrated ? appliedCouponCode : null);
  const breakdown = calculatePriceBreakdown(activeItems, appliedCoupon);

  const evaluations = useMemo(
    () => evaluateCoupons(COUPONS, breakdown.subtotal, activeItems),
    [activeItems, breakdown.subtotal]
  );

  const available = evaluations.filter((e) => e.eligible);
  const unavailable = evaluations.filter((e) => !e.eligible);

  const handleManualApply = (rawCode: string) => {
    const result = validateCouponCode(
      rawCode,
      COUPONS,
      breakdown.subtotal,
      activeItems
    );
    if (!result.ok) {
      setError(result.error);
      return;
    }
    setError("");
    setCodeInput("");
    applyCouponCode(result.coupon.code);
    router.push("/bag");
  };

  const handleTicketApply = (code: string) => {
    if (appliedCouponCode?.toUpperCase() === code.toUpperCase()) {
      removeCoupon();
      return;
    }
    handleManualApply(code);
  };

  const handleCopy = async (code: string) => {
    try {
      await navigator.clipboard.writeText(code);
      setCopiedCode(code);
      showToast(`Copied ${code}`);
      window.setTimeout(() => setCopiedCode(null), 1800);
    } catch {
      showToast(`Code: ${code}`);
    }
  };

  const renderTicket = (entry: CouponEvaluation) => {
    const { coupon, eligible, isBestOffer, reason, effectiveSavings } = entry;
    const isApplied =
      appliedCouponCode?.toUpperCase() === coupon.code.toUpperCase();
    const termsOpen = openTermsCode === coupon.code;
    const copied = copiedCode === coupon.code;

    return (
      <article
        key={coupon.code}
        className={cn(
          "vybe-ticket relative border px-5 py-4 mb-3 transition-colors",
          eligible ? "border-taupe" : "border-taupe/70 opacity-65",
          isBestOffer && eligible ? "border-ink" : ""
        )}
      >
        <div className="flex items-start justify-between gap-3">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-mono text-[0.9rem] font-bold tracking-[0.04em] text-ink">
                {coupon.code}
              </span>
              <button
                type="button"
                onClick={() => handleCopy(coupon.code)}
                className="inline-flex items-center gap-1 text-[0.72rem] text-slate underline underline-offset-2 hover:text-ink cursor-pointer"
                aria-label={`Copy coupon code ${coupon.code}`}
              >
                {copied ? (
                  <>
                    <Check className="h-3 w-3" /> copied
                  </>
                ) : (
                  <>
                    <Copy className="h-3 w-3" /> copy
                  </>
                )}
              </button>
            </div>
            <h3 className="mt-1 text-[1rem] font-medium text-ink">
              {coupon.title}
            </h3>
            <p className="text-[0.83rem] text-slate mt-0.5">
              {coupon.description}
            </p>
            <p className="mt-1.5 font-mono text-[0.68rem] text-slate/90">
              Min. {formatINR(coupon.minOrder)} · Valid till{" "}
              {formatDate(coupon.expiresAt)}
            </p>
          </div>

          <div className="flex flex-col items-end gap-1.5 shrink-0">
            {isBestOffer && eligible ? (
              <span className="bg-ink px-2 py-0.5 font-mono text-[0.63rem] uppercase tracking-[0.06em] text-cream whitespace-nowrap">
                best offer
              </span>
            ) : null}
            {eligible && effectiveSavings > 0 ? (
              <span className="font-mono text-[0.72rem] text-ink whitespace-nowrap">
                save {formatINR(effectiveSavings)}
              </span>
            ) : null}
          </div>
        </div>

        <div className="mt-3 flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={() =>
              setOpenTermsCode((prev) =>
                prev === coupon.code ? null : coupon.code
              )
            }
            aria-expanded={termsOpen}
            className="inline-flex items-center gap-1 text-[0.76rem] text-slate underline underline-offset-2 hover:text-ink cursor-pointer"
          >
            {termsOpen ? "hide terms" : "terms"}
            {termsOpen ? (
              <ChevronUp className="h-3 w-3" />
            ) : (
              <ChevronDown className="h-3 w-3" />
            )}
          </button>

          {eligible ? (
            <button
              type="button"
              onClick={() => handleTicketApply(coupon.code)}
              className={cn(
                "border px-4 py-1.5 text-[0.8rem] transition-colors cursor-pointer min-h-[34px]",
                isApplied
                  ? "border-ink bg-ink text-cream hover:bg-black"
                  : "border-ink bg-transparent text-ink hover:bg-ink hover:text-cream"
              )}
            >
              {isApplied ? "applied · remove" : "apply"}
            </button>
          ) : null}
        </div>

        {!eligible && reason ? (
          <p className="mt-2.5 text-[0.78rem] text-error font-medium">{reason}</p>
        ) : null}

        {termsOpen ? (
          <div className="mt-3 border-t border-dashed border-taupe/70 pt-2.5 text-[0.76rem] leading-[1.5] text-slate">
            <ul className="list-disc pl-4 space-y-0.5">
              {coupon.terms.map((line, i) => (
                <li key={i}>{line}</li>
              ))}
            </ul>
            <p className="mt-1.5">
              Minimum eligible order: {formatINR(coupon.minOrder)} · Expires{" "}
              {formatDate(coupon.expiresAt)}.
            </p>
          </div>
        ) : null}
      </article>
    );
  };

  return (
    <PageShell screen="coupons">
      <div className="mx-auto max-w-[720px] px-[clamp(16px,4vw,40px)] py-9 pb-16">
        <div className="mb-5 flex flex-wrap items-baseline justify-between gap-2">
          <h1 className="text-[1.6rem] font-semibold text-ink">
            Coupons &amp; offers
          </h1>
          <span className="font-mono text-[0.74rem] text-slate">
            Bag subtotal: {formatINR(breakdown.subtotal)}
          </span>
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleManualApply(codeInput);
          }}
          className="flex border border-ink bg-cream mb-2.5"
          noValidate
        >
          <label htmlFor="manual-coupon-input" className="sr-only">
            Enter coupon code
          </label>
          <input
            id="manual-coupon-input"
            type="text"
            value={codeInput}
            onChange={(e) => {
              setCodeInput(e.target.value);
              if (error) setError("");
            }}
            placeholder="enter coupon code"
            className="flex-1 bg-transparent px-3.5 py-3 font-mono text-[0.86rem] uppercase tracking-[0.04em] text-ink placeholder:normal-case placeholder:tracking-normal placeholder:text-slate focus:outline-none"
          />
          <button
            type="submit"
            className="bg-ink px-5 text-[0.85rem] text-cream transition-colors hover:bg-black cursor-pointer"
          >
            apply
          </button>
        </form>

        {error ? (
          <p role="alert" className="mb-5 text-[0.82rem] font-medium text-error">
            {error}
          </p>
        ) : (
          <p className="mb-5 text-[0.75rem] text-slate">
            One coupon per order. Applying an offer returns you to your bag with
            updated totals.
          </p>
        )}

        {hydrated && activeItems.length === 0 ? (
          <p className="mb-5 border border-dashed border-taupe bg-cream/80 px-4 py-3 text-[0.86rem] text-slate">
            Your bag is empty, so offers are shown against a ₹0 order — add a
            piece first to see what you unlock.
          </p>
        ) : null}

        <h2 className="mt-6 mb-2.5 text-[0.82rem] italic text-slate">
          Available on your order ({available.length})
        </h2>
        {available.length > 0 ? (
          available.map(renderTicket)
        ) : (
          <p className="text-[0.86rem] text-slate mb-4">
            None yet — add a little more to your bag to unlock savings.
          </p>
        )}

        <h2 className="mt-7 mb-2.5 text-[0.82rem] italic text-slate">
          Not yet available ({unavailable.length})
        </h2>
        {unavailable.map(renderTicket)}

        <div className="mt-6 flex flex-wrap gap-3">
          <Link href="/bag">
            <Button>back to bag</Button>
          </Link>
          <Link href="/shop">
            <Button variant="outline">browse pieces</Button>
          </Link>
        </div>
      </div>
    </PageShell>
  );
}
