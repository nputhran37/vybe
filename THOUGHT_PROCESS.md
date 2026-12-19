# Thought Process — VYBE ("Wear your frequency")

## Design direction

Instead of building a generic white-and-blue e-commerce template, **VYBE** is styled like a **tailor's fitting-room ledger**:

- **Five-tone paper palette:** `--ink` (`#252323`), `--slate` (`#70798c`), `--cream` (`#f5f1ed`), `--sand` (`#dad2bc`), `--taupe` (`#a99985`), paired with muted terracotta errors (`#7a3b2e` on light, `#e7b39e` on dark).
- **Screen-specific atmosphere:** Each step of the flow shifts surface subtly so shoppers intuitively *feel* where they are:
  1. **Shop** — warm cream ledger grid with crisp 1px hairline dividers.
  2. **Bag** — muted sand sheet that slows browsing down for review.
  3. **Coupons** — diagonally striped sand ledger with perforated ticket notches.
  4. **Checkout** — deep ink dark canvas for focus and trust, paired with a bright cream Order Summary panel.
  5. **Success** — soft radial sand-to-cream glow with an animated checkmark.
- **Typography:** Optical-size **Fraunces** (serif with italic accents) paired with **Space Mono** for coupon codes, badges, and SKUs, with `tabular-nums` so prices never jitter during quantity updates.
- **Cohesive local imagery:** All 14 catalogue assets are stored locally in `public/images/` on matching warm sand backdrops, avoiding external CDN flakiness and broken images.

## Key engineering decisions

1. **Single source of truth for pricing (`src/lib/pricing.ts`):**
   Every screen — Bag, Coupons, Checkout, and Success — computes totals through `calculatePriceBreakdown()` and `evaluateCoupons()`. That guarantees amounts always agree across screens and handles subtle edge cases:
   - Free delivery triggers strictly *above* `₹999` (`₹1,000+` is free, `₹999` pays `₹49`).
   - `FREESHIP` waives the `₹49` fee only when delivery would otherwise apply, so it never wrongly claims `"best offer"` on orders that already qualify for free delivery.
   - `FLAT200` enforces its real category exclusion (`Capsules`).
   - `amountPayable` is checked strictly `< ₹5,000` for Cash on Delivery eligibility.

2. **Hydration-safe persistence (`src/store/useStore.ts`):**
   Zustand `persist` stores cart items (keyed as `${productId}::${variantId}`), wishlist, applied coupon, saved addresses, delivery window, last payment method, and last order in `localStorage`. A lightweight `useHasHydrated()` hook prevents React hydration mismatches between SSR and client state.

3. **Variant merging & Undo recovery:**
   Changing an item's variant in the Bag automatically merges quantities if the destination variant is already present, instead of creating duplicate rows. Removing an item or moving it to the wishlist triggers a toast with one-click **undo**.

4. **Strict checkout validation & mocked safety:**
   - UPI format regex validation + `fail@upi` test hook for experiencing failure & retry.
   - Card input auto-grouping in fours, `MM/YY` auto-formatting with past-expiry check, Luhn checksum validation, and live Visa / Mastercard / RuPay prefix detection.
   - Pay button stays disabled until the active method is valid and locks immediately during processing to prevent double taps.

5. **Accessibility & responsiveness (`360px` to `1440px`):**
   Visible `:focus-visible` outlines, semantic landmarks, `aria-pressed` / `aria-current` / `aria-live` announcements, `role="alert"` inline errors, Escape-dismissible dialogs, sticky mobile Pay bar, and `prefers-reduced-motion` support.

## Trade-offs

- **Client-side only:** No real backend or payment gateway (per assignment brief). Orders, addresses, and student-ID verification are mocked locally.
- **No external image CDN:** Storing generated photography in `public/images/` keeps the app 100% reliable and fast with zero network failures, at the cost of a slightly larger repository size (~2–5 MB total).
- **Capsule product collage (`p13`):** Generated from the actual studio photos of the 5 pieces included in *The Neutral Capsule* so shoppers immediately see the real garments inside the bundle.

## What I'd improve with more time

- Add a dedicated product detail sheet/route (`/product/[slug]`) with outfit-pairing previews showing *which* pieces from the catalogue pair together visually.
- Add automated unit tests (Vitest) for `src/lib/pricing.ts` and `src/lib/validation.ts`, plus Playwright E2E coverage across all five screens.
- Support URL-synced filters (`?category=Tops&palette=sand&sort=price-asc`) so filtered views can be shared and bookmarked.
- Add a keyboard-accessible command palette (`Cmd+K`) to jump between pieces, coupons, and bag.
