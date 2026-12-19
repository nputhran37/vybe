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
type GenderFilter = "all" | "women" | "men" | "unisex";

const GENDER_FILTERS: { id: GenderFilter; label: string }[] = [
  { id: "all", label: "All" },
  { id: "women", label: "Women" },
  { id: "men", label: "Men" },
  { id: "unisex", label: "Unisex" },
];

export function ShopClient() {
  const searchParams = useSearchParams();
  const hydrated = useHasHydrated();
  const wishlist = useVybeStore((s) => s.wishlist);

  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState<string>("All");
  const [genderFilter, setGenderFilter] = useState<GenderFilter>("all");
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
    if (genderFilter === "women") {
      list = list.filter((p) => p.gender === "women" || p.gender === "unisex");
    } else if (genderFilter === "men") {
      list = list.filter((p) => p.gender === "men" || p.gender === "unisex");
    } else if (genderFilter === "unisex") {
      list = list.filter((p) => p.gender === "unisex");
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
  }, [category, genderFilter, hydrated, palette, search, showWishOnly, sort, wishlist]);

  const clearFilters = () => {
    setSearch("");
    setCategory("All");
    setGenderFilter("all");
    setPalette(null);
    setSort("");
    setShowWishOnly(false);
  };

  const hasActiveFilters =
    Boolean(search.trim()) ||
    category !== "All" ||
    genderFilter !== "all" ||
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
      <section className="relative w-full overflow-hidden border-b border-taupe bg-ink min-h-[380px] sm:min-h-[450px] lg:min-h-[520px] flex flex-col justify-between">
        <Image
          src="/images/shop-banner.jpg"
          alt="VYBE monochrome architectural editorial campaign"
          fill
          priority
          sizes="100vw"
          className="object-cover object-[50%_28%]"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-b from-ink/80 via-ink/10 to-ink/60"
        />
        <div className="relative z-10 mx-auto w-full max-w-[1180px] px-[clamp(16px,4vw,40px)] pt-10 sm:pt-12 text-center">
          <p className="font-mono text-[0.65rem] tracking-[0.18em] uppercase text-sand/90 mb-2">
            VYBE · Capsule Edit
          </p>
          <h1 className="text-[clamp(1.65rem,4.2vw,3.15rem)] leading-[1.04] font-semibold tracking-[0.03em] text-cream uppercase drop-shadow-sm">
            This is where your{" "}
            <i className="font-normal italic normal-case tracking-[-0.01em] text-sand">
              vybe
            </i>{" "}
            begins.
          </h1>
        </div>
        <div className="h-8" aria-hidden="true" />
      </section>

      <div className="mx-auto max-w-[1180px] px-[clamp(16px,4vw,40px)]">
        {/* Feature Strip */}
        <section className="border-b border-taupe">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4">
            <div className="py-3.5 pr-5 border-b lg:border-b-0 sm:border-r border-taupe">
              <span className="block text-[0.92rem] font-semibold text-ink">
                By palette
              </span>
              <small className="block text-[0.78rem] text-slate">
                Filter by tone.
              </small>
            </div>
            <div className="py-3.5 sm:pl-5 lg:px-5 border-b lg:border-b-0 lg:border-r border-taupe">
              <span className="block text-[0.92rem] font-semibold text-ink">
                Pairs instantly
              </span>
              <small className="block text-[0.78rem] text-slate">
                Made to mix.
              </small>
            </div>
            <div className="py-3.5 pr-5 border-b sm:border-b-0 sm:border-r lg:px-5 border-taupe">
              <span className="block text-[0.92rem] font-semibold text-ink">
                Fewer pieces
              </span>
              <small className="block text-[0.78rem] text-slate">
                More outfits.
              </small>
            </div>
            <div className="py-3.5 sm:pl-5">
              <span className="block text-[0.92rem] font-semibold text-ink">
                Capsules
              </span>
              <small className="block text-[0.78rem] text-slate">
                Ready-made sets.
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

          <div className="flex flex-wrap gap-1.5" role="group" aria-label="Filter by gender">
            {GENDER_FILTERS.map((g) => (
              <button
                key={g.id}
                type="button"
                onClick={() => setGenderFilter(g.id)}
                aria-pressed={genderFilter === g.id}
                className={cn(
                  "border px-3 py-1.5 text-[0.78rem] font-mono uppercase tracking-[0.04em] transition-colors cursor-pointer",
                  genderFilter === g.id
                    ? "border-ink bg-ink text-cream"
                    : "border-taupe text-ink hover:border-ink"
                )}
              >
                {g.label}
              </button>
            ))}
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
              {genderFilter !== "all" ? ` · ${genderFilter}` : ""}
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
