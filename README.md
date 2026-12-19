# VYBE — Style what you own. Discover what you need.

A 100% client-side personal wardrobe stylist & five-screen fashion shopping flow built with **Next.js (App Router)**, **TypeScript**, **Tailwind CSS v4**, **Zustand**, **IndexedDB**, and **Framer Motion**.

No backend, no database server, and no external AI/ML model required — wardrobe photos live locally in IndexedDB, attributes and outfit combinations run through a deterministic rule-based engine, and payments are mocked.

> **Live demo:** _Add your Vercel deployment URL after importing the repo._

---

## Core flow

1. **Home / Landing (`/`)** — VYBE branding (*"Style what you own. Discover what you need."*), two primary entry paths (**Upload My Wardrobe** & **Describe an Item**), plus quick links to **My Wardrobe**, **Saved Outfits**, **Shop**, and **Bag**.
2. **Upload My Wardrobe (`/wardrobe`)** — Drag & drop or multi-file image upload stored locally in **IndexedDB** (`vybe-wardrobe-db`). Supports Tops, Bottoms, Dresses, Outerwear, Footwear, and Accessories with editable attributes (category, colour, pattern, fit, style), replace photo, delete, and refresh persistence.
3. **Describe an Item (`/describe`)** — Manual item description flow with quick presets (e.g. *Dark blue wide-leg jeans*), colour swatches, pattern, fit, style, and notes. Both Path A and Path B feed directly into the same recommendation experience.
4. **Styling Preferences (`/style`)** — Choose Occasion (`College`, `Casual outing`, `Date`, `Party`, `Office`, `Travel`, `Festive`), Aesthetic (`Minimal`, `Streetwear`, `Old Money`, `Casual`, `Chic`, `Vintage`, `Sporty`), optional colours, fit, weather, coverage, and focus wardrobe items.
5. **Personalised Outfit Recommendations (`/outfits`)** — Pure rule-based engine (`src/lib/stylistEngine.ts`) generating 4 cohesive looks that **prioritise owned wardrobe items first** and fill only missing slots with matching VYBE catalogue pieces. Includes colour compatibility score, occasion suitability, styling tips, **View Outfit** modal, **Save Outfit**, **Try Another Combination**, individual **Shop Missing Pieces** with size/colour picker, and one-click **Shop Complete Look**.
6. **Saved Outfits & History (`/saved`)** — Revisit saved outfits or reopen previously generated recommendation batches.

---

## Five mandatory shopping screens (Quickeee assignment)

1. **Product Listing (`/shop`)** — 14 capsule-wardrobe pieces with cohesive local studio photography, palette swatch filter, category chips, search, wishlist, sort (featured, price ↑/↓, discount ↓), inline variant picker + qty stepper, skeleton loader, and empty state.
2. **Shopping Bag (`/bag`)** — Editable variant dropdown (merges duplicates), qty stepper, remove with **undo** toast, move to wishlist, price breakdown (MRP, discount, coupon, delivery free strictly above `₹999` else `₹49`), `"Add ₹X more"` progress bar, and savings highlight.
3. **Coupons (`/coupons`)** — 6 mock coupons (flat `WARDROBE500`/`FLAT200`, percentage with cap `WELCOME15`/`STUDENT20`/`NEWYOU10`, delivery waiver `FREESHIP`), `FLAT200` Capsules exclusion, Available vs Unavailable with exact unlock reasons, `best offer` tag, copy code, expandable terms, and manual code validation.
4. **Checkout & Payment (`/checkout`)** — Dark-ink trust screen with cream Order Summary panel & sticky mobile Pay bar. Saved address with **change** & validated **add new** dialogs, delivery window picker, remembered payment method, **UPI** (apps + format validation + `fail@upi` retry path), **Card** (saved masked cards, 4-digit grouping, Luhn check, Visa/Mastercard/RuPay detection, MM/YY expiry, CVV, name), **Net banking** (quick picks + full list), and **COD** (`< ₹5,000` only).
5. **Order Success (`/success`)** — Animated draw-on checkmark, Order ID (`VB...`), amount paid, payment method, timestamp, items summary, ETA, working **download receipt** (`.txt`), and **continue shopping** (clears bag and returns to `/shop`).

---

## Tech stack

| Layer | Technology |
| --- | --- |
| Framework | **Next.js 16** (App Router) |
| Language | **TypeScript** (strict mode) |
| Styling | **Tailwind CSS v4** (custom warm cream/sand/ink ledger palette) |
| UI Primitives | Custom Shadcn-style accessible components (`Button`, `Dialog`) |
| Animations | **Framer Motion** + SVG checkmark draw |
| State | **Zustand** (`useStore.ts` for cart/coupons/checkout, `useStylistStore.ts` for wardrobe/preferences/outfits) |
| Persistence | `localStorage` (state & metadata) + **IndexedDB** (uploaded wardrobe images) |
| Icons | **Lucide React** |
| Fonts | Google Fonts — **Fraunces** + **Space Mono** |
| Backend / AI | **None** — deterministic rule-based styling & mocked payments |

---

## Getting started

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

### Verification commands

```bash
npx tsc --noEmit
npm run lint
npm run build
```

### Testing tips

- **Quick stylist test:** Go to `/describe`, tap *Dark blue wide-leg jeans*, click **save & style this piece**, choose **College** or **Date**, and click **generate my outfits**.
- **Mock UPI failure:** On `/checkout`, pick **UPI**, enter `fail@upi`, and click Pay to verify error handling & retry.
- **Valid Luhn test cards:** Visa `4532 0151 1283 0366`, Mastercard `5425 2334 3010 9903`, RuPay `6070 0000 0000 0002`.
- **COD limit:** Add any Capsule (`> ₹5,000`) and try selecting Cash on delivery.
- **Free delivery threshold:** Orders strictly above `₹999` ship free; `₹999` and below incur `₹49` unless `FREESHIP` is applied.

See [THOUGHT_PROCESS.md](./THOUGHT_PROCESS.md) for architecture and design trade-offs.
