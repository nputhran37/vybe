# VYBE — Wear your frequency

A five-screen capsule-wardrobe shopping flow built for the **Quickeee Software Development Intern — Engineering Assignment**.

Styled like a tailor's fitting-room ledger: warm cream and sand paper tones, hairline rules, editorial `Fraunces` serif paired with `Space Mono` codes/badges, perforated coupon tickets, and a calm dark-ink checkout screen.

> **Live demo:** _Add your Vercel deployment URL after importing the repo._

---

## Tech stack

| Layer | Technology |
| --- | --- |
| Framework | **Next.js 16** (App Router) |
| Language | **TypeScript** (strict mode) |
| Styling | **Tailwind CSS v4** with custom ledger tokens |
| UI Primitives | Custom Shadcn-style accessible components (`Button`, `Dialog`) |
| Animations | **Framer Motion** (page transitions, variant reveal, cart layout, confirmation) + SVG checkmark draw |
| State Management | **Zustand** with `persist` middleware |
| Persistence | `localStorage` (`vybe-store-v1`) |
| Data | Local typed mock catalogue, coupons, addresses, and delivery slots |
| Icons | **Lucide React** |
| Fonts | Google Fonts — **Fraunces** + **Space Mono** |
| Product Photography | Local cohesive studio assets in `public/images/` (zero broken external URLs) |
| Deployment | **Vercel** |

> **Typography note:** The project originally started with DM Sans + Playfair Display, and was switched to **Fraunces** + **Space Mono** to faithfully match the final VYBE fitting-room ledger UI design.

---

## The five screens

1. **Product listing (`/`)**
   - 14 capsule-wardrobe products across Tops, Bottoms, Outerwear, Dresses, Accessories, and curated Capsules.
   - Editorial hero with 4-column feature strip, colour-palette swatch filter (`ink`, `slate`, `sand`, `taupe`, `ivory`), category chips, live search, wishlist toggle, and sort (featured, price ↑/↓, discount ↓).
   - Inline variant selector (size or colour swatch) + live quantity stepper on cards.
   - Shimmer skeleton loader, empty state with clear-filters recovery, and live header bag count badge.
2. **Bag (`/bag`)**
   - Warm sand ledger surface with editable variant dropdown (merges duplicates automatically), quantity stepper, remove with **undo toast**, and **move to wishlist**.
   - Single-source-of-truth price breakdown: Total MRP, Discount on MRP, Coupon discount, Delivery (`Free` strictly above ₹999, else ₹49), and Amount payable.
   - Free-delivery progress indicator (`"Add ₹X more for free delivery."`) and `"You're saving ₹X"` highlight.
   - Coupon link / applied coupon removal and empty bag state.
3. **Coupons (`/coupons`)**
   - Diagonal-striped sand ledger background with perforated ticket cards.
   - 6 coupons covering flat (`WARDROBE500`, `FLAT200`), percentage with cap (`WELCOME15`, `STUDENT20`, `NEWYOU10`), and delivery waiver (`FREESHIP`).
   - Category exclusion enforcement (`FLAT200` is not valid on `Capsules`).
   - Split into **Available** and **Not yet available** with exact unlock reasons, `best offer` highlight, copy code button, expandable terms, and manual code entry with clear validation errors.
4. **Checkout & payment (`/checkout`)**
   - High-trust dark-ink (`#252323`) surface paired with a crisp cream Order Summary side panel (and sticky mobile pay bar).
   - Saved delivery address with working **change** modal and **add new** modal (validated Indian mobile + 6-digit pincode, persisted locally).
   - Delivery window selector (standard, morning, evening).
   - Payment methods:
     - **UPI**: Google Pay, PhonePe, Paytm quick picks + UPI ID format validation.
     - **Card**: saved masked cards + manual entry grouped in fours, live **Visa / Mastercard / RuPay** detection, Luhn checksum validation, `MM/YY` expiry check, CVV, and cardholder name.
     - **Net banking**: popular bank quick picks + full bank list dropdown.
     - **Cash on delivery**: strictly enabled only for orders **under ₹5,000**.
   - Remembers last used payment method.
   - Pay button displays exact payable amount, stays disabled until valid, and shows a processing state that blocks double taps.
5. **Payment success (`/success`)**
   - Animated SVG draw-on checkmark, Order ID (`VB...`), amount paid, payment method, date & time, shipping city/pincode, items summary, and estimated delivery date.
   - **Continue shopping** clears the bag, coupon, and order state and returns to `/`.
   - **Download receipt** generates a clean `.txt` receipt file locally.

---

## Testing tips

- **Mock UPI failure & retry:** Select **UPI**, enter `fail@upi`, and click Pay. You'll see a clear failure state with nothing charged and a `try again` button.
- **Valid test cards (mocked, Luhn-valid):**
  - Visa: `4532 0151 1283 0366`
  - Mastercard: `5425 2334 3010 9903`
  - RuPay: `6070 0000 0000 0002`
- **Free delivery threshold:** Orders strictly above `₹999` ship free; `₹999` and below incur `₹49` unless `FREESHIP` is applied.
- **COD rule:** Try adding a Capsule (over `₹5,000`) and selecting Cash on delivery — checkout clearly blocks it and asks for another method.
- **Persistence:** Refresh at any point — your bag, wishlist, applied coupon, added addresses, delivery window, and last used payment method persist via `localStorage`.

---

## Getting started

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### Quality checks

```bash
npx tsc --noEmit
npm run lint
npm run build
```

---

## Project structure

```
src/
├── app/
│   ├── layout.tsx          # Fraunces + Space Mono fonts, metadata, tokens
│   ├── globals.css         # Ledger surfaces, ticket notch, skeleton, tick draw
│   ├── page.tsx            # Screen 01: Product listing
│   ├── bag/page.tsx        # Screen 02: Bag
│   ├── coupons/page.tsx    # Screen 03: Coupons & offers
│   ├── checkout/page.tsx   # Screen 04: Checkout & payment
│   └── success/page.tsx    # Screen 05: Payment success
├── components/
│   ├── layout/             # Header, Footer, PageShell, ToastHost
│   ├── shared/             # OrderSummary (single source of truth UI)
│   ├── shop/               # ShopClient, ProductCard, ProductSkeletonGrid
│   ├── bag/                # BagClient
│   ├── coupons/            # CouponsClient
│   ├── checkout/           # CheckoutClient
│   ├── success/            # SuccessClient
│   └── ui/                 # Customized Button, Dialog primitives
├── data/                   # catalog.ts, coupons.ts, addresses.ts
├── lib/                    # format.ts, pricing.ts, validation.ts, utils.ts
├── store/                  # useStore.ts (Zustand + localStorage)
└── types/                  # store.ts
```

---

## Thought process

See [THOUGHT_PROCESS.md](./THOUGHT_PROCESS.md) for design direction, architectural decisions, trade-offs, and next steps.
