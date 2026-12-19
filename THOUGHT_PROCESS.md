# Thought Process — VYBE

## Product & design direction

**VYBE** (*"Style what you own. Discover what you need."*) flips typical e-commerce on its head: instead of dropping users straight into a grid pushing them to buy more, the landing experience puts the user's **existing wardrobe** first and treats shopping as a surgical step to fill real gaps.

Visually, the entire app shares a cohesive **tailor's fitting-room ledger** aesthetic:
- **Warm editorial palette:** `--cream` (`#f5f1ed`), `--sand` (`#dad2bc`), `--taupe` (`#a99985`), `--ink` (`#252323`), and muted `--slate` (`#70798c`).
- **Typography:** Optical-size **Fraunces** serif paired with **Space Mono** for badges, codes, metadata, and SKUs (`tabular-nums` prevents jitter).
- **Screen-specific atmosphere:** Each phase shifts subtly — warm cream for styling/catalogue, muted sand for Bag, diagonally striped sand with perforated ticket notches for Coupons, deep ink for Checkout focus & trust, and a soft radial glow for Order Success.

## Key engineering decisions

1. **Zero backend, zero external AI model:**
   - Everything runs 100% locally in the browser for instant speed, complete privacy, and easy deployment on Vercel.
   - `src/lib/imageDb.ts` compresses uploaded photos on a canvas and stores them in **IndexedDB** (`vybe-wardrobe-db`) so multiple phone photos survive refreshes without blowing past `localStorage`'s 5 MB quota.
   - `src/lib/stylistEngine.ts` implements a clean, UI-agnostic rule-based recommendation engine: filename attribute suggestions (always editable/confirmable by the user), colour harmony scoring, weather/modesty/occasion filtering, owned-first outfit assembly, and real catalogue SKU matching for missing items.

2. **Separated Zustand stores:**
   - `useStore.ts` handles the commerce flow (bag, wishlist, coupons, addresses, delivery window, remembered payment method, order).
   - `useStylistStore.ts` handles wardrobe metadata, styling preferences, current recommendation batch, saved outfits, and outfit history.
   - Both persist cleanly to `localStorage` and use `useSyncExternalStore` hydration guards to eliminate SSR hydration mismatches.

3. **Single source of truth for pricing (`src/lib/pricing.ts`):**
   - Bag, Coupons, Checkout, and Success all compute totals through `calculatePriceBreakdown()` and `evaluateCoupons()`.
   - Enforces free delivery strictly above `₹999`, `FREESHIP` waiver logic, `FLAT200` Capsules exclusion, and COD `< ₹5,000`.

4. **Seamless handoff from styling to shopping:**
   - Missing pieces inside any outfit card link directly to real catalogue items with inline size/colour selection or one-click **Shop Complete Look** straight into `/bag`.
   - Navigation stays calm and uncluttered, revealing the 5-step Quickeee shopping stepper (`1 · shop → 5 · done`) automatically when inside the shopping routes.

5. **Scope discipline:**
   - Intentionally omitted the separate "Explore different ways to style existing clothes" mode per product scope, keeping the primary journey sharp: Upload/Describe → Styling Preferences → Personalised Outfits → Shop Missing Pieces → Checkout → Order Success.

## Trade-offs

- **Filename-based attribute prefill:** Without an external vision model, image uploads infer initial tags from the filename and always expose one-click attribute editing for accuracy.
- **Footwear recommendations:** The 14-piece studio catalogue covers Tops, Bottoms, Outerwear, Dresses, Accessories, and Capsules; when a user lacks footwear, outfits provide a curated neutral footwear pairing tip rather than recommending a mismatched SKU.
- **Client-side only:** No real backend or payment gateway; orders, addresses, and receipt generation are mocked locally.

## Next steps with more time

- Add optional on-device color extraction (reading dominant pixel color from the uploaded wardrobe photo canvas) to prefill colour even more accurately with zero backend.
- Add Vitest unit tests covering `stylistEngine.ts`, `pricing.ts`, and `validation.ts`, plus Playwright E2E checks across desktop and mobile viewports.
- Add URL-synced filters on `/shop`.
