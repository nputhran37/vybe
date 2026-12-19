"use client";

import React, { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Lock, CheckCircle2, CreditCard, ShieldCheck } from "lucide-react";
import {
  BANKS_ALL,
  BANKS_QUICK,
  DELIVERY_SLOTS,
  SAVED_MOCK_CARDS,
} from "@/data/addresses";
import type {
  Address,
  PaymentMethodType,
  PaymentSummary,
  UpiApp,
} from "@/types/store";
import { formatINR } from "@/lib/format";
import { calculatePriceBreakdown } from "@/lib/pricing";
import {
  detectCardNetwork,
  formatCardExpiry,
  formatCardNumber,
  isValidIndianPhone,
  isValidIndianPincode,
  isValidUpiId,
  maskCardLast4,
  passesLuhnCheck,
  validateCardCvv,
  validateCardExpiry,
  validateCardName,
} from "@/lib/validation";
import {
  getAppliedCoupon,
  useHasHydrated,
  useVybeStore,
} from "@/store/useStore";
import { PageShell } from "@/components/layout/PageShell";
import { OrderSummary } from "@/components/shared/OrderSummary";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { cn } from "@/lib/utils";

const UPI_APPS: { id: UpiApp; label: string; suffix: string }[] = [
  { id: "gpay", label: "Google Pay", suffix: "@okicici" },
  { id: "phonepe", label: "PhonePe", suffix: "@ybl" },
  { id: "paytm", label: "Paytm", suffix: "@paytm" },
];

const PAYMENT_TABS: { id: PaymentMethodType; label: string }[] = [
  { id: "upi", label: "UPI" },
  { id: "card", label: "Card" },
  { id: "netbanking", label: "Net banking" },
  { id: "cod", label: "Cash on delivery" },
];

const NETWORK_LABEL = {
  visa: "Visa",
  mastercard: "Mastercard",
  rupay: "RuPay",
  unknown: "",
} as const;

export function CheckoutClient() {
  const router = useRouter();
  const hydrated = useHasHydrated();

  const bag = useVybeStore((s) => s.bag);
  const appliedCouponCode = useVybeStore((s) => s.appliedCouponCode);
  const addresses = useVybeStore((s) => s.addresses);
  const selectedAddressId = useVybeStore((s) => s.selectedAddressId);
  const deliverySlotId = useVybeStore((s) => s.deliverySlotId);
  const lastPaymentMethod = useVybeStore((s) => s.lastPaymentMethod);

  const selectAddress = useVybeStore((s) => s.selectAddress);
  const addAddress = useVybeStore((s) => s.addAddress);
  const setDeliverySlot = useVybeStore((s) => s.setDeliverySlot);
  const setLastPaymentMethod = useVybeStore((s) => s.setLastPaymentMethod);
  const setLastOrder = useVybeStore((s) => s.setLastOrder);

  const appliedCoupon = getAppliedCoupon(hydrated ? appliedCouponCode : null);
  const breakdown = calculatePriceBreakdown(hydrated ? bag : [], appliedCoupon);
  const activeAddress: Address =
    addresses.find((a) => a.id === selectedAddressId) ?? addresses[0];

  // Modals for address switching / adding
  const [changeAddrOpen, setChangeAddrOpen] = useState(false);
  const [addAddrOpen, setAddAddrOpen] = useState(false);
  const [addrForm, setAddrForm] = useState({
    fullName: "",
    phone: "",
    line1: "",
    line2: "",
    city: "",
    state: "",
    pincode: "",
    tag: "Home" as Address["tag"],
  });
  const [addrErrors, setAddrErrors] = useState<Record<string, string>>({});

  // Payment state (falls back to remembered lastPaymentMethod once hydrated)
  const [selectedPayMethod, setSelectedPayMethod] =
    useState<PaymentMethodType | null>(null);
  const payMethod = selectedPayMethod ?? (hydrated ? lastPaymentMethod : null);
  const [upiApp, setUpiApp] = useState<UpiApp | null>(null);
  const [upiId, setUpiId] = useState("");
  const [card, setCard] = useState({
    num: "",
    exp: "",
    cvv: "",
    name: "",
  });
  const [savedCardId, setSavedCardId] = useState<string | null>(null);
  const [savedCardCvv, setSavedCardCvv] = useState("");
  const [bank, setBank] = useState("");
  const [processing, setProcessing] = useState(false);
  const [payError, setPayError] = useState("");

  const cardNetwork = detectCardNetwork(card.num);
  const cardDigits = card.num.replace(/\D/g, "");
  const cardExpiryCheck = card.exp ? validateCardExpiry(card.exp) : null;
  const cardLuhnOk = cardDigits.length >= 13 ? passesLuhnCheck(card.num) : false;

  const isPaymentValid = (() => {
    if (!hydrated || bag.length === 0) return false;
    if (payMethod === "upi") {
      return isValidUpiId(upiId);
    }
    if (payMethod === "card") {
      if (savedCardId) {
        return validateCardCvv(savedCardCvv);
      }
      return (
        cardDigits.length >= 15 &&
        cardLuhnOk &&
        Boolean(cardExpiryCheck?.valid) &&
        validateCardCvv(card.cvv) &&
        validateCardName(card.name)
      );
    }
    if (payMethod === "netbanking") {
      return Boolean(bank);
    }
    if (payMethod === "cod") {
      return breakdown.codEligible;
    }
    return false;
  })();

  const handleSelectMethod = (method: PaymentMethodType) => {
    setSelectedPayMethod(method);
    setPayError("");
    setLastPaymentMethod(method);
  };

  const handleSelectUpiApp = (app: UpiApp) => {
    setUpiApp(app);
    setPayError("");
    if (!upiId.trim()) {
      const def = UPI_APPS.find((a) => a.id === app);
      if (def) setUpiId(`namya${def.suffix}`);
    }
  };

  const handleAddAddressSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const errs: Record<string, string> = {};
    if (addrForm.fullName.trim().length < 2)
      errs.fullName = "Enter the recipient's full name.";
    if (!isValidIndianPhone(addrForm.phone))
      errs.phone = "Enter a valid 10-digit Indian mobile number.";
    if (addrForm.line1.trim().length < 5)
      errs.line1 = "Enter street / house / building details.";
    if (addrForm.city.trim().length < 2) errs.city = "Enter a city.";
    if (addrForm.state.trim().length < 2) errs.state = "Enter a state.";
    if (!isValidIndianPincode(addrForm.pincode))
      errs.pincode = "Enter a valid 6-digit Indian pincode.";

    setAddrErrors(errs);
    if (Object.keys(errs).length > 0) return;

    addAddress({
      fullName: addrForm.fullName.trim(),
      phone: addrForm.phone.replace(/\D/g, ""),
      line1: addrForm.line1.trim(),
      line2: addrForm.line2.trim() || undefined,
      city: addrForm.city.trim(),
      state: addrForm.state.trim(),
      pincode: addrForm.pincode.replace(/\D/g, ""),
      tag: addrForm.tag,
    });

    setAddrForm({
      fullName: "",
      phone: "",
      line1: "",
      line2: "",
      city: "",
      state: "",
      pincode: "",
      tag: "Home",
    });
    setAddrErrors({});
    setAddAddrOpen(false);
  };

  const handlePay = () => {
    if (processing || !isPaymentValid || !payMethod) return;

    setProcessing(true);
    setPayError("");
    setLastPaymentMethod(payMethod);

    window.setTimeout(() => {
      // Mock failure path for testing retries
      if (payMethod === "upi" && upiId.trim().toLowerCase() === "fail@upi") {
        setProcessing(false);
        setPayError(
          "Your UPI ID declined this payment. Nothing has been charged — check the ID and try again, or choose another method."
        );
        return;
      }

      const selectedSlot =
        DELIVERY_SLOTS.find((s) => s.id === deliverySlotId) ??
        DELIVERY_SLOTS[0];
      const now = new Date();
      const eta = new Date(
        now.getTime() + selectedSlot.extraDays * 24 * 60 * 60 * 1000
      );

      let payment: PaymentSummary;
      if (payMethod === "upi") {
        payment = {
          method: "upi",
          label: `UPI · ${upiId.trim()}`,
          upiApp: upiApp ?? undefined,
          upiId: upiId.trim(),
        };
      } else if (payMethod === "card") {
        const picked = SAVED_MOCK_CARDS.find((sc) => sc.id === savedCardId);
        if (picked) {
          payment = {
            method: "card",
            label: `${NETWORK_LABEL[picked.network]} •••• ${picked.last4}`,
            cardLast4: picked.last4,
            cardNetwork: picked.network,
          };
        } else {
          const last4 = maskCardLast4(card.num);
          const netLabel = NETWORK_LABEL[cardNetwork] || "Card";
          payment = {
            method: "card",
            label: `${netLabel} •••• ${last4}`,
            cardLast4: last4,
            cardNetwork,
          };
        }
      } else if (payMethod === "netbanking") {
        payment = {
          method: "netbanking",
          label: `Net banking · ${bank}`,
          bankName: bank,
        };
      } else {
        payment = {
          method: "cod",
          label: "Cash on delivery",
        };
      }

      setLastOrder({
        orderId: `VB${Math.floor(100000 + Math.random() * 899999)}`,
        createdAt: now.toISOString(),
        estimatedDelivery: eta.toISOString(),
        deliverySlot: `${selectedSlot.label} (${selectedSlot.detail})`,
        items: bag.map((item) => ({ ...item })),
        address: { ...activeAddress },
        appliedCouponCode: appliedCoupon?.code ?? null,
        breakdown: { ...breakdown },
        payment,
        status: "confirmed",
      });

      setProcessing(false);
      router.push("/success");
    }, 1350);
  };

  const maskedPhone = (phone: string) =>
    phone.length >= 10
      ? `+91 ${phone.slice(0, 2)}xxxxxx${phone.slice(-2)}`
      : `+91 ${phone}`;

  return (
    <PageShell screen="checkout">
      <div className="relative isolate min-h-[calc(100dvh-130px)]">
        {/* Moody monochrome editorial backdrop */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 -z-10 overflow-hidden bg-ink"
        >
          <Image
            src="/images/checkout-bg.jpg"
            alt=""
            fill
            priority
            sizes="100vw"
            className="object-cover object-[50%_18%] opacity-55"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-ink/78 via-ink/68 to-ink/88" />
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_25%,rgba(37,35,35,0.72)_100%)]" />
        </div>

        <div className="relative z-10 mx-auto max-w-[1180px] px-[clamp(16px,4vw,40px)] pb-32 lg:pb-16">
        {!hydrated ? (
          <div className="py-12 grid grid-cols-1 lg:grid-cols-[1.4fr_1fr] gap-7">
            <div className="space-y-4">
              <div className="h-36 bg-cream/10 animate-pulse" />
              <div className="h-64 bg-cream/10 animate-pulse" />
            </div>
            <div className="h-72 bg-cream/10 animate-pulse" />
          </div>
        ) : bag.length === 0 ? (
          <div className="py-24 text-center">
            <h1 className="text-[1.6rem] font-semibold text-cream mb-2">
              Your bag is empty
            </h1>
            <p className="text-[0.95rem] text-sand/80 max-w-[38ch] mx-auto">
              Add a few pieces before heading to checkout.
            </p>
            <Link href="/shop" className="inline-block mt-6">
              <Button variant="cream">back to shop</Button>
            </Link>
          </div>
        ) : (
          <div className="pt-8">
            <div className="mb-6 flex flex-wrap items-center justify-between gap-2 border-b border-slate pb-3">
              <div>
                <h1 className="text-[1.6rem] font-semibold text-cream">
                  Checkout &amp; payment
                </h1>
                <p className="mt-0.5 flex items-center gap-1.5 text-[0.78rem] text-sand/80">
                  <ShieldCheck className="h-3.5 w-3.5 text-sand" />
                  Mocked checkout — no real card details are stored or charged.
                </p>
              </div>
              <Link
                href="/bag"
                className="text-[0.8rem] text-sand underline underline-offset-2 hover:text-cream"
              >
                ← edit bag
              </Link>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-[1.4fr_1fr] gap-7 items-start">
              {/* Left column: Address, Slot, Payment */}
              <div className="space-y-5">
                {/* Address Block */}
                <section className="border border-slate/75 bg-ink/72 p-5 backdrop-blur-md">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <div className="flex items-center gap-2">
                        <h2 className="text-[1rem] font-semibold text-cream">
                          Delivery address
                        </h2>
                        <span className="border border-slate px-1.5 py-0.5 font-mono text-[0.62rem] uppercase text-sand">
                          {activeAddress.tag}
                        </span>
                      </div>
                      <p className="mt-2 text-[0.9rem] leading-[1.55] text-sand">
                        {activeAddress.fullName}
                        <br />
                        {activeAddress.line1}
                        {activeAddress.line2 ? (
                          <>
                            <br />
                            {activeAddress.line2}
                          </>
                        ) : null}
                        <br />
                        {activeAddress.city}, {activeAddress.state}{" "}
                        {activeAddress.pincode}
                        <br />
                        {maskedPhone(activeAddress.phone)}
                      </p>
                    </div>
                  </div>
                  <div className="mt-3.5 flex gap-5">
                    <button
                      type="button"
                      onClick={() => setChangeAddrOpen(true)}
                      className="text-[0.82rem] text-sand underline underline-offset-2 hover:text-cream cursor-pointer"
                    >
                      change
                    </button>
                    <button
                      type="button"
                      onClick={() => setAddAddrOpen(true)}
                      className="text-[0.82rem] text-sand underline underline-offset-2 hover:text-cream cursor-pointer"
                    >
                      add new
                    </button>
                  </div>
                </section>

                {/* Delivery Slot Picker (nice-to-have) */}
                <section className="border border-slate/75 bg-ink/72 p-5 backdrop-blur-md">
                  <h2 className="text-[1rem] font-semibold text-cream mb-3">
                    Delivery window
                  </h2>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                    {DELIVERY_SLOTS.map((slot) => {
                      const active = slot.id === deliverySlotId;
                      return (
                        <button
                          key={slot.id}
                          type="button"
                          onClick={() => setDeliverySlot(slot.id)}
                          aria-pressed={active}
                          className={cn(
                            "border p-3 text-left transition-colors cursor-pointer",
                            active
                              ? "border-cream bg-cream text-ink"
                              : "border-slate text-sand hover:border-sand"
                          )}
                        >
                          <div className="text-[0.84rem] font-medium">
                            {slot.label}
                          </div>
                          <div
                            className={cn(
                              "mt-0.5 text-[0.72rem]",
                              active ? "text-slate" : "text-taupe"
                            )}
                          >
                            {slot.detail}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </section>

                {/* Payment Method Block */}
                <section className="border border-slate/75 bg-ink/72 p-5 backdrop-blur-md">
                  <h2 className="text-[1rem] font-semibold text-cream mb-3.5">
                    Payment method
                  </h2>

                  <div
                    role="tablist"
                    aria-label="Payment methods"
                    className="flex flex-wrap border-b border-slate mb-4"
                  >
                    {PAYMENT_TABS.map((tab) => {
                      const active = payMethod === tab.id;
                      return (
                        <button
                          key={tab.id}
                          type="button"
                          role="tab"
                          aria-selected={active}
                          onClick={() => handleSelectMethod(tab.id)}
                          className={cn(
                            "mr-5 border-b-2 px-1 py-2.5 text-[0.88rem] transition-colors cursor-pointer",
                            active
                              ? "border-cream font-semibold text-cream"
                              : "border-transparent text-taupe hover:text-sand"
                          )}
                        >
                          {tab.label}
                        </button>
                      );
                    })}
                  </div>

                  <div>
                    {!payMethod ? (
                      <p className="text-[0.88rem] text-taupe py-2">
                        Choose a payment method above to continue.
                      </p>
                    ) : null}

                    {/* UPI */}
                    {payMethod === "upi" ? (
                      <div className="space-y-3">
                        <div className="flex flex-wrap gap-2.5">
                          {UPI_APPS.map((app) => {
                            const active = upiApp === app.id;
                            return (
                              <button
                                key={app.id}
                                type="button"
                                onClick={() => handleSelectUpiApp(app.id)}
                                aria-pressed={active}
                                className={cn(
                                  "border px-4 py-2 text-[0.82rem] transition-colors cursor-pointer min-h-[38px]",
                                  active
                                    ? "border-cream bg-cream text-ink font-medium"
                                    : "border-slate text-sand hover:border-cream"
                                )}
                              >
                                {app.label}
                              </button>
                            );
                          })}
                        </div>

                        <div>
                          <label
                            htmlFor="upi-id-input"
                            className="block text-[0.78rem] text-taupe mt-2 mb-1"
                          >
                            Enter your UPI ID
                          </label>
                          <input
                            id="upi-id-input"
                            type="text"
                            value={upiId}
                            onChange={(e) => {
                              setUpiId(e.target.value);
                              if (payError) setPayError("");
                            }}
                            placeholder="yourname@okicici"
                            autoComplete="off"
                            className="w-full border-b border-slate bg-transparent py-2.5 text-[0.94rem] text-cream placeholder:text-taupe/60 focus:border-cream focus:outline-none"
                          />
                          {upiId && !isValidUpiId(upiId) ? (
                            <p
                              role="alert"
                              className="mt-1.5 text-[0.76rem] text-error-dark"
                            >
                              That doesn&apos;t look like a valid UPI ID — try
                              name@bank.
                            </p>
                          ) : null}
                          <p className="mt-2 font-mono text-[0.68rem] text-taupe">
                            Tip: try <span className="text-sand">fail@upi</span>{" "}
                            to test the payment failure &amp; retry state.
                          </p>
                        </div>
                      </div>
                    ) : null}

                    {/* Card */}
                    {payMethod === "card" ? (
                      <div className="space-y-4">
                        {/* Saved Masked Cards */}
                        <div>
                          <p className="text-[0.76rem] text-taupe mb-2">
                            Saved cards (mocked)
                          </p>
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                            {SAVED_MOCK_CARDS.map((sc) => {
                              const active = savedCardId === sc.id;
                              return (
                                <button
                                  key={sc.id}
                                  type="button"
                                  onClick={() => {
                                    setSavedCardId(active ? null : sc.id);
                                    setSavedCardCvv("");
                                  }}
                                  aria-pressed={active}
                                  className={cn(
                                    "flex items-center justify-between border px-3.5 py-2.5 text-left transition-colors cursor-pointer",
                                    active
                                      ? "border-cream bg-cream text-ink"
                                      : "border-slate text-sand hover:border-cream"
                                  )}
                                >
                                  <div>
                                    <div className="font-mono text-[0.78rem]">
                                      {sc.maskedNumber}
                                    </div>
                                    <div
                                      className={cn(
                                        "text-[0.7rem]",
                                        active ? "text-slate" : "text-taupe"
                                      )}
                                    >
                                      {NETWORK_LABEL[sc.network]} · Exp{" "}
                                      {sc.expiry}
                                    </div>
                                  </div>
                                  <CreditCard className="h-4 w-4 shrink-0" />
                                </button>
                              );
                            })}
                          </div>
                        </div>

                        {savedCardId ? (
                          <div className="max-w-[160px]">
                            <label
                              htmlFor="saved-card-cvv"
                              className="block text-[0.78rem] text-taupe mb-1"
                            >
                              CVV for selected card
                            </label>
                            <input
                              id="saved-card-cvv"
                              type="password"
                              inputMode="numeric"
                              maxLength={4}
                              placeholder="123"
                              value={savedCardCvv}
                              onChange={(e) =>
                                setSavedCardCvv(
                                  e.target.value.replace(/\D/g, "").slice(0, 4)
                                )
                              }
                              className="w-full border-b border-slate bg-transparent py-2 text-[0.94rem] text-cream placeholder:text-taupe/60 focus:border-cream focus:outline-none"
                            />
                          </div>
                        ) : (
                          <div className="space-y-3 pt-1">
                            <div>
                              <div className="flex items-center justify-between mb-1">
                                <label
                                  htmlFor="card-num"
                                  className="text-[0.78rem] text-taupe"
                                >
                                  Card number
                                </label>
                                {cardNetwork !== "unknown" ? (
                                  <span className="border border-sand/60 px-2 py-0.5 font-mono text-[0.65rem] uppercase text-cream">
                                    {NETWORK_LABEL[cardNetwork]}
                                  </span>
                                ) : null}
                              </div>
                              <input
                                id="card-num"
                                type="text"
                                inputMode="numeric"
                                placeholder="4532 0151 1283 0366"
                                value={card.num}
                                onChange={(e) =>
                                  setCard((c) => ({
                                    ...c,
                                    num: formatCardNumber(e.target.value),
                                  }))
                                }
                                autoComplete="cc-number"
                                className="w-full border-b border-slate bg-transparent py-2 text-[0.95rem] font-mono text-cream placeholder:text-taupe/50 focus:border-cream focus:outline-none"
                              />
                              {cardDigits.length >= 13 && !cardLuhnOk ? (
                                <p className="mt-1 text-[0.75rem] text-error-dark">
                                  Card number doesn&apos;t pass checksum validation.
                                </p>
                              ) : null}
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                              <div>
                                <label
                                  htmlFor="card-exp"
                                  className="block text-[0.78rem] text-taupe mb-1"
                                >
                                  Expiry (MM/YY)
                                </label>
                                <input
                                  id="card-exp"
                                  type="text"
                                  inputMode="numeric"
                                  placeholder="08/29"
                                  value={card.exp}
                                  onChange={(e) =>
                                    setCard((c) => ({
                                      ...c,
                                      exp: formatCardExpiry(e.target.value),
                                    }))
                                  }
                                  autoComplete="cc-exp"
                                  className="w-full border-b border-slate bg-transparent py-2 text-[0.94rem] font-mono text-cream placeholder:text-taupe/50 focus:border-cream focus:outline-none"
                                />
                                {card.exp.length === 5 &&
                                cardExpiryCheck &&
                                !cardExpiryCheck.valid ? (
                                  <p className="mt-1 text-[0.74rem] text-error-dark">
                                    {cardExpiryCheck.error}
                                  </p>
                                ) : null}
                              </div>

                              <div>
                                <label
                                  htmlFor="card-cvv"
                                  className="block text-[0.78rem] text-taupe mb-1"
                                >
                                  CVV
                                </label>
                                <input
                                  id="card-cvv"
                                  type="password"
                                  inputMode="numeric"
                                  maxLength={4}
                                  placeholder="123"
                                  value={card.cvv}
                                  onChange={(e) =>
                                    setCard((c) => ({
                                      ...c,
                                      cvv: e.target.value
                                        .replace(/\D/g, "")
                                        .slice(0, 4),
                                    }))
                                  }
                                  autoComplete="cc-csc"
                                  className="w-full border-b border-slate bg-transparent py-2 text-[0.94rem] font-mono text-cream placeholder:text-taupe/50 focus:border-cream focus:outline-none"
                                />
                              </div>
                            </div>

                            <div>
                              <label
                                htmlFor="card-name"
                                className="block text-[0.78rem] text-taupe mb-1"
                              >
                                Name on card
                              </label>
                              <input
                                id="card-name"
                                type="text"
                                placeholder="As printed on card"
                                value={card.name}
                                onChange={(e) =>
                                  setCard((c) => ({ ...c, name: e.target.value }))
                                }
                                autoComplete="cc-name"
                                className="w-full border-b border-slate bg-transparent py-2 text-[0.94rem] text-cream placeholder:text-taupe/50 focus:border-cream focus:outline-none"
                              />
                            </div>
                          </div>
                        )}
                      </div>
                    ) : null}

                    {/* Net banking */}
                    {payMethod === "netbanking" ? (
                      <div className="space-y-3">
                        <p className="text-[0.78rem] text-taupe">
                          Popular banks
                        </p>
                        <div className="flex flex-wrap gap-2">
                          {BANKS_QUICK.map((b) => {
                            const active = bank === b;
                            return (
                              <button
                                key={b}
                                type="button"
                                onClick={() => setBank(b)}
                                aria-pressed={active}
                                className={cn(
                                  "border px-3.5 py-2 text-[0.82rem] transition-colors cursor-pointer min-h-[38px]",
                                  active
                                    ? "border-cream bg-cream text-ink font-medium"
                                    : "border-slate text-sand hover:border-cream"
                                )}
                              >
                                {b}
                              </button>
                            );
                          })}
                        </div>

                        <div>
                          <label
                            htmlFor="all-banks-select"
                            className="block text-[0.78rem] text-taupe mt-2 mb-1"
                          >
                            Or choose from all banks
                          </label>
                          <select
                            id="all-banks-select"
                            value={bank}
                            onChange={(e) => setBank(e.target.value)}
                            className="w-full border-b border-slate bg-ink py-2.5 text-[0.92rem] text-cream focus:border-cream focus:outline-none cursor-pointer"
                          >
                            <option value="">Select a bank</option>
                            {BANKS_ALL.map((b) => (
                              <option key={b} value={b} className="bg-ink text-cream">
                                {b}
                              </option>
                            ))}
                          </select>
                        </div>
                      </div>
                    ) : null}

                    {/* Cash on delivery */}
                    {payMethod === "cod" ? (
                      breakdown.codEligible ? (
                        <p className="text-[0.9rem] text-sand py-1">
                          Pay {formatINR(breakdown.amountPayable)} in cash or
                          UPI at your doorstep when your order arrives.
                        </p>
                      ) : (
                        <p
                          role="alert"
                          className="text-[0.84rem] text-error-dark py-1"
                        >
                          Cash on delivery is only available for orders under
                          ₹5,000. Your order total is{" "}
                          {formatINR(breakdown.amountPayable)} — please choose
                          UPI, Card, or Net banking.
                        </p>
                      )
                    ) : null}
                  </div>
                </section>

                {/* Error & Desktop Pay Action */}
                {payError ? (
                  <div
                    role="alert"
                    className="border border-error bg-error-bg px-4 py-3 text-[0.86rem] text-error-ink"
                  >
                    <strong className="block mb-1">Payment failed</strong>
                    <p>{payError}</p>
                    <button
                      type="button"
                      onClick={() => setPayError("")}
                      className="mt-2.5 border border-error px-3.5 py-1 text-[0.78rem] text-error-ink hover:bg-error hover:text-cream cursor-pointer transition-colors"
                    >
                      try again
                    </button>
                  </div>
                ) : null}

                <div className="hidden lg:block">
                  <Button
                    variant="cream"
                    size="lg"
                    disabled={!isPaymentValid || processing}
                    onClick={handlePay}
                    className="w-full"
                  >
                    {processing ? (
                      <>
                        <span
                          aria-hidden="true"
                          className="h-4 w-4 rounded-full border-2 border-ink/30 border-t-ink animate-spin"
                        />
                        processing your payment…
                      </>
                    ) : (
                      <>
                        <Lock className="h-4 w-4" />
                        pay {formatINR(breakdown.amountPayable)}
                      </>
                    )}
                  </Button>
                </div>
              </div>

              {/* Right Column: Light Ledger Order Summary */}
              <aside className="lg:sticky lg:top-24">
                <OrderSummary
                  breakdown={breakdown}
                  appliedCoupon={appliedCoupon}
                  showCouponLink={false}
                  showDeliveryHint={false}
                  showSavings
                />
                <div className="mt-3 border border-slate/70 bg-ink/72 px-4 py-3 text-[0.76rem] text-sand/90 backdrop-blur-md">
                  <strong className="text-cream font-medium">
                    {breakdown.itemCount} piece
                    {breakdown.itemCount === 1 ? "" : "s"}
                  </strong>{" "}
                  —{" "}
                  {bag
                    .map((item) => `${item.name} (${item.variantLabel})`)
                    .join(", ")}
                </div>
              </aside>
            </div>
          </div>
        )}
        </div>
      </div>

      {/* Sticky Mobile Pay Bar */}
      {hydrated && bag.length > 0 ? (
        <div className="lg:hidden fixed inset-x-0 bottom-0 z-30 border-t border-cream bg-ink px-4 py-3 shadow-2xl">
          <div className="flex items-center justify-between gap-3 max-w-[1180px] mx-auto">
            <div>
              <div className="font-mono text-[0.65rem] uppercase tracking-[0.08em] text-taupe">
                Payable
              </div>
              <div className="text-[1.08rem] font-bold text-cream">
                {formatINR(breakdown.amountPayable)}
              </div>
            </div>
            <Button
              variant="cream"
              disabled={!isPaymentValid || processing}
              onClick={handlePay}
              className="flex-1 max-w-[230px] font-semibold"
            >
              {processing ? (
                <>
                  <span
                    aria-hidden="true"
                    className="h-3.5 w-3.5 rounded-full border-2 border-ink/30 border-t-ink animate-spin"
                  />
                  processing…
                </>
              ) : (
                `pay ${formatINR(breakdown.amountPayable)}`
              )}
            </Button>
          </div>
        </div>
      ) : null}

      {/* Change Address Modal */}
      <Dialog
        open={changeAddrOpen}
        onClose={() => setChangeAddrOpen(false)}
        title="Choose delivery address"
        description="Select a saved address or add a new one."
        tone="dark"
      >
        <div className="space-y-3">
          {addresses.map((addr) => {
            const active = addr.id === activeAddress.id;
            return (
              <button
                key={addr.id}
                type="button"
                onClick={() => {
                  selectAddress(addr.id);
                  setChangeAddrOpen(false);
                }}
                className={cn(
                  "w-full border p-4 text-left transition-colors cursor-pointer",
                  active
                    ? "border-cream bg-cream text-ink"
                    : "border-slate text-sand hover:border-cream"
                )}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-medium text-[0.94rem]">
                    {addr.fullName}{" "}
                    <span className="font-mono text-[0.64rem] uppercase ml-1 opacity-75">
                      [{addr.tag}]
                    </span>
                  </span>
                  {active ? <CheckCircle2 className="h-4 w-4" /> : null}
                </div>
                <p
                  className={cn(
                    "mt-1 text-[0.82rem] leading-[1.45]",
                    active ? "text-slate" : "text-taupe"
                  )}
                >
                  {addr.line1}
                  {addr.line2 ? `, ${addr.line2}` : ""}, {addr.city},{" "}
                  {addr.state} {addr.pincode}
                </p>
              </button>
            );
          })}
          <Button
            variant="outlineLight"
            className="w-full mt-2"
            onClick={() => {
              setChangeAddrOpen(false);
              setAddAddrOpen(true);
            }}
          >
            + add new address
          </Button>
        </div>
      </Dialog>

      {/* Add Address Modal */}
      <Dialog
        open={addAddrOpen}
        onClose={() => setAddAddrOpen(false)}
        title="Add a new address"
        description="Saved locally in your browser (mocked)."
        tone="dark"
      >
        <form onSubmit={handleAddAddressSubmit} className="space-y-3.5" noValidate>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label
                htmlFor="addr-name"
                className="block text-[0.76rem] text-taupe mb-1"
              >
                Full name
              </label>
              <input
                id="addr-name"
                type="text"
                value={addrForm.fullName}
                onChange={(e) =>
                  setAddrForm((f) => ({ ...f, fullName: e.target.value }))
                }
                className="w-full border-b border-slate bg-transparent py-2 text-[0.9rem] text-cream focus:border-cream focus:outline-none"
              />
              {addrErrors.fullName ? (
                <p className="mt-1 text-[0.72rem] text-error-dark">
                  {addrErrors.fullName}
                </p>
              ) : null}
            </div>
            <div>
              <label
                htmlFor="addr-phone"
                className="block text-[0.76rem] text-taupe mb-1"
              >
                Mobile number
              </label>
              <input
                id="addr-phone"
                type="tel"
                inputMode="numeric"
                maxLength={10}
                value={addrForm.phone}
                onChange={(e) =>
                  setAddrForm((f) => ({
                    ...f,
                    phone: e.target.value.replace(/\D/g, "").slice(0, 10),
                  }))
                }
                placeholder="9876543210"
                className="w-full border-b border-slate bg-transparent py-2 text-[0.9rem] text-cream focus:border-cream focus:outline-none"
              />
              {addrErrors.phone ? (
                <p className="mt-1 text-[0.72rem] text-error-dark">
                  {addrErrors.phone}
                </p>
              ) : null}
            </div>
          </div>

          <div>
            <label
              htmlFor="addr-line1"
              className="block text-[0.76rem] text-taupe mb-1"
            >
              Address line 1
            </label>
            <input
              id="addr-line1"
              type="text"
              value={addrForm.line1}
              onChange={(e) =>
                setAddrForm((f) => ({ ...f, line1: e.target.value }))
              }
              placeholder="House / flat, building, street"
              className="w-full border-b border-slate bg-transparent py-2 text-[0.9rem] text-cream focus:border-cream focus:outline-none"
            />
            {addrErrors.line1 ? (
              <p className="mt-1 text-[0.72rem] text-error-dark">
                {addrErrors.line1}
              </p>
            ) : null}
          </div>

          <div>
            <label
              htmlFor="addr-line2"
              className="block text-[0.76rem] text-taupe mb-1"
            >
              Landmark / area (optional)
            </label>
            <input
              id="addr-line2"
              type="text"
              value={addrForm.line2}
              onChange={(e) =>
                setAddrForm((f) => ({ ...f, line2: e.target.value }))
              }
              className="w-full border-b border-slate bg-transparent py-2 text-[0.9rem] text-cream focus:border-cream focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label
                htmlFor="addr-city"
                className="block text-[0.76rem] text-taupe mb-1"
              >
                City
              </label>
              <input
                id="addr-city"
                type="text"
                value={addrForm.city}
                onChange={(e) =>
                  setAddrForm((f) => ({ ...f, city: e.target.value }))
                }
                className="w-full border-b border-slate bg-transparent py-2 text-[0.9rem] text-cream focus:border-cream focus:outline-none"
              />
              {addrErrors.city ? (
                <p className="mt-1 text-[0.72rem] text-error-dark">
                  {addrErrors.city}
                </p>
              ) : null}
            </div>
            <div>
              <label
                htmlFor="addr-state"
                className="block text-[0.76rem] text-taupe mb-1"
              >
                State
              </label>
              <input
                id="addr-state"
                type="text"
                value={addrForm.state}
                onChange={(e) =>
                  setAddrForm((f) => ({ ...f, state: e.target.value }))
                }
                className="w-full border-b border-slate bg-transparent py-2 text-[0.9rem] text-cream focus:border-cream focus:outline-none"
              />
              {addrErrors.state ? (
                <p className="mt-1 text-[0.72rem] text-error-dark">
                  {addrErrors.state}
                </p>
              ) : null}
            </div>
            <div>
              <label
                htmlFor="addr-pin"
                className="block text-[0.76rem] text-taupe mb-1"
              >
                Pincode
              </label>
              <input
                id="addr-pin"
                type="text"
                inputMode="numeric"
                maxLength={6}
                value={addrForm.pincode}
                onChange={(e) =>
                  setAddrForm((f) => ({
                    ...f,
                    pincode: e.target.value.replace(/\D/g, "").slice(0, 6),
                  }))
                }
                placeholder="400050"
                className="w-full border-b border-slate bg-transparent py-2 text-[0.9rem] font-mono text-cream focus:border-cream focus:outline-none"
              />
              {addrErrors.pincode ? (
                <p className="mt-1 text-[0.72rem] text-error-dark">
                  {addrErrors.pincode}
                </p>
              ) : null}
            </div>
          </div>

          <div className="flex gap-2 pt-1">
            {(["Home", "Work", "Other"] as const).map((tag) => (
              <button
                key={tag}
                type="button"
                onClick={() => setAddrForm((f) => ({ ...f, tag }))}
                className={cn(
                  "border px-3 py-1 text-[0.78rem] cursor-pointer",
                  addrForm.tag === tag
                    ? "border-cream bg-cream text-ink"
                    : "border-slate text-sand"
                )}
              >
                {tag}
              </button>
            ))}
          </div>

          <div className="pt-2 flex gap-3">
            <Button type="submit" variant="cream" className="flex-1">
              save &amp; deliver here
            </Button>
            <Button
              type="button"
              variant="outlineLight"
              onClick={() => setAddAddrOpen(false)}
            >
              cancel
            </Button>
          </div>
        </form>
      </Dialog>
    </PageShell>
  );
}
