"use client";

import React, { useEffect, useMemo, useState } from "react";
import Image from "next/image";
import { useSearchParams } from "next/navigation";
import { CATEGORIES, PALETTES, PRODUCTS } from "@/data/catalog";
import type { PaletteId } from "@/types/store";
import { getDiscountPercent } from "@/lib/format";
import { useHasHydrated, useVybeStore } from "@/store/useStore";
import { PageShell } from "@/components/layout/PageShell";
import { ProductCard } from "@/components/shop/ProductCard";
import { ProductSkeletonGrid } from "@/components/shop/ProductSkeletonGrid";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

type SortOption = "" | "price-asc" | "price-desc" | "discount";

export function ShopClient() {
  const searchParams = useSearchParams();
  const hydrated = useHasHydrated();
  const wishlist = useVybeStore((s) => s.wishlist);

  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState<string>("All");
  const [palette, setPalette] = useState<PaletteId | null>(null);
  const [sort, setSort] = useState<SortOption>("");
  const [showWishOnly, setShowWishOnly] = useState(
    searchParams.get("wishlist") === "1"
  );

  useEffect(() => {
    const timer = window.setTimeout(() => setLoading(false), 450);
    return () => window.clearTimeout(timer);
  }, []);

  const filteredProducts = useMemo(() => {
    let list = PRODUCTS.slice();

    if (showWishOnly && hydrated) {
      list = list.filter((p) => wishlist.includes(p.id));
    }
    if (category !== "All") {
      list = list.filter((p) => p.category === category);
    }
    if (palette) {
      list = list.filter((p) => p.palette === palette);
    }
    const query = search.trim().toLowerCase();
    if (query) {
      list = list.filter((p) =>
        `${p.name} ${p.brand} ${p.category} ${p.palette}`
          .toLowerCase()
          .includes(query)
      );
    }

    if (sort === "price-asc") {
      list.sort((a, b) => a.price - b.price);
    } else if (sort === "price-desc") {
      list.sort((a, b) => b.price - a.price);
    } else if (sort === "discount") {
      list.sort(
        (a, b) =>
          getDiscountPercent(b.mrp, b.price) -
          getDiscountPercent(a.mrp, a.price)
      );
    }

    return list;
  }, [category, hydrated, palette, search, showWishOnly, sort, wishlist]);

  const clearFilters = () => {
    setSearch("");
    setCategory("All");
    setPalette(null);
    setSort("");
    setShowWishOnly(false);
  };

  const hasActiveFilters =
    Boolean(search.trim()) ||
    category !== "All" ||
    Boolean(palette) ||
    showWishOnly;

  return (
    <PageShell
      screen="shop"
      search={search}
      onSearchChange={setSearch}
      showWishOnly={showWishOnly}
      onToggleWishOnly={() => setShowWishOnly((prev) => !prev)}
    >
      {/* Full-bleed Monochrome Editorial Shop Banner */}
      <section className="relative w-full overflow-hidden border-b border-taupe bg-ink min-h-[340px] sm:min-h-[420px] lg:min-h-[470px] flex flex-col justify-end">
        <Image
          src="/images/checkout-bg.jpg"
          alt="VYBE monochrome editorial campaign"
          fill
          priority
          sizes="100vw"
          className="object-cover object-[50%_18%]"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-t from-ink/88 via-ink/30 to-ink/25"
        />
        <div className="relative z-10 mx-auto w-full max-w-[1180px] px-[clamp(16px,4vw,40px)] pb-8 pt-24">
          <p className="font-mono text-[0.68rem] tracking-[0.16em] uppercase text-sand/90 mb-2">
            VYBE · Wear your frequency
          </p>
          <h1 className="text-[clamp(2rem,4.8vw,3.35rem)] leading-[1.02] font-semibold tracking-[-0.02em] max-w-[14ch] text-cream drop-shadow-sm">
            Build your wardrobe intelligently.
          </h1>
          <p className="mt-2.5 max-w-[46ch] text-[0.98rem] leading-[1.5] text-cream/85 italic">
            A capsule wardrobe, assembled rather than accumulated — fewer
            pieces, all of them wearable together.
          </p>
        </div>
      </section>

      <div className="mx-auto max-w-[1180px] px-[clamp(16px,4vw,40px)]">
        {/* Feature Strip */}
        <section className="border-b border-taupe">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4">
            <div className="py-4 pr-5 border-b lg:border-b-0 sm:border-r border-taupe">
              <span className="block text-[0.95rem] font-semibold mb-1 text-ink">
                Shop by colour palette
              </span>
              <small className="block text-[0.82rem] leading-[1.4] text-slate max-w-[24ch]">
                Tap a swatch below to see only pieces in that tone.
              </small>
            </div>
            <div className="py-4 sm:pl-5 lg:px-5 border-b lg:border-b-0 lg:border-r border-taupe">
              <span className="block text-[0.95rem] font-semibold mb-1 text-ink">
                Pairs with what you own
              </span>
              <small className="block text-[0.82rem] leading-[1.4] text-slate max-w-[24ch]">
                Each piece notes how many other pieces it already works with.
              </small>
            </div>
            <div className="py-4 pr-5 border-b sm:border-b-0 sm:border-r lg:px-5 border-taupe">
              <span className="block text-[0.95rem] font-semibold mb-1 text-ink">
                Fewer pieces, more outfits
              </span>
              <small className="block text-[0.82rem] leading-[1.4] text-slate max-w-[24ch]">
                Every item here is picked to combine, not compete.
              </small>
            </div>
            <div className="py-4 sm:pl-5">
              <span className="block text-[0.95rem] font-semibold mb-1 text-ink">
                Curated bundles
              </span>
              <small className="block text-[0.82rem] leading-[1.4] text-slate max-w-[24ch]">
                Whole capsules put together for you, under &ldquo;Capsules&rdquo;.
              </small>
            </div>
          </div>
        </section>

        {/* Controls Bar */}
        <section
          aria-label="Filter and sort products"
          className="flex flex-wrap items-end gap-x-5 gap-y-4 py-5 border-b border-taupe"
        >
          <div className="flex items-center gap-2" role="group" aria-label="Filter by colour palette">
            {PALETTES.map((sw) => {
              const active = palette === sw.id;
              return (
                <button
                  key={sw.id}
                  type="button"
                  onClick={() =>
                    setPalette((prev) => (prev === sw.id ? null : sw.id))
                  }
                  aria-label={`Filter by ${sw.label} palette`}
                  aria-pressed={active}
                  title={sw.label}
                  className={cn(
                    "h-6 w-6 rounded-full border border-ink/25 transition-transform hover:scale-110 cursor-pointer",
                    active ? "outline-2 outline-ink outline-offset-2" : ""
                  )}
                  style={{ backgroundColor: sw.hex }}
                />
              );
            })}
          </div>

          <div
            className="flex flex-wrap gap-1.5"
            role="group"
            aria-label="Filter by category"
          >
            {CATEGORIES.map((cat) => {
              const active = category === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setCategory(cat)}
                  aria-pressed={active}
                  className={cn(
                    "rounded-full border px-3.5 py-1.5 text-[0.82rem] transition-colors cursor-pointer",
                    active
                      ? "border-ink bg-ink text-cream"
                      : "border-taupe bg-transparent text-ink hover:border-ink"
                  )}
                >
                  {cat}
                </button>
              );
            })}
          </div>

          <label className="ml-auto flex items-center gap-2">
            <span className="sr-only">Sort products</span>
            <select
              value={sort}
              onChange={(e) => setSort(e.target.value as SortOption)}
              className="border-b border-taupe bg-transparent px-1 py-1.5 text-[0.85rem] text-ink focus:border-ink focus:outline-none cursor-pointer"
            >
              <option value="">sort: featured</option>
              <option value="price-asc">price: low to high</option>
              <option value="price-desc">price: high to low</option>
              <option value="discount">discount: highest first</option>
            </select>
          </label>

          <div className="w-full flex flex-wrap items-center justify-between gap-2 text-[0.78rem] text-slate">
            <span>
              {filteredProducts.length} piece
              {filteredProducts.length === 1 ? "" : "s"}
              {showWishOnly ? " in your wishlist" : ""}
              {palette ? ` · palette: ${palette}` : ""}
            </span>
            {hasActiveFilters ? (
              <button
                type="button"
                onClick={clearFilters}
                className="underline underline-offset-2 text-ink hover:text-slate cursor-pointer"
              >
                clear all filters
              </button>
            ) : null}
          </div>
        </section>

        {/* Catalogue Grid / Skeleton / Empty */}
        {loading ? (
          <ProductSkeletonGrid />
        ) : filteredProducts.length === 0 ? (
          <div className="px-5 py-20 text-center text-slate">
            <h2 className="text-[1.45rem] font-semibold text-ink mb-2">
              {showWishOnly && wishlist.length === 0
                ? "Your wishlist is empty"
                : "Nothing matches yet"}
            </h2>
            <p className="text-[0.95rem] max-w-[38ch] mx-auto">
              {showWishOnly && wishlist.length === 0
                ? "Tap the heart on any piece to save it for later."
                : "Try another colour swatch, category, or clear your search."}
            </p>
            <Button onClick={clearFilters} className="mt-5">
              clear filters
            </Button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-px bg-taupe border-x border-b border-taupe mb-14">
            {filteredProducts.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                hydrated={hydrated}
              />
            ))}
          </div>
        )}
      </div>
    </PageShell>
  );
}
