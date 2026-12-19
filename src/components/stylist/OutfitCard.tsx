"use client";

import React from "react";
import Image from "next/image";
import { Bookmark, Eye, ShoppingBag } from "lucide-react";
import { findProductById } from "@/data/catalog";
import type { OutfitRecommendation, WardrobeItem } from "@/types/stylist";
import { WardrobeThumb } from "@/components/stylist/WardrobeThumb";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface OutfitCardProps {
  outfit: OutfitRecommendation;
  wardrobe: WardrobeItem[];
  saved: boolean;
  onToggleSave: () => void;
  onView: () => void;
  onShopMissing: () => void;
}

export function OutfitCard({
  outfit,
  wardrobe,
  saved,
  onToggleSave,
  onView,
  onShopMissing,
}: OutfitCardProps) {
  const visualPieces = outfit.pieces.slice(0, 4);

  return (
    <article className="flex flex-col border border-taupe bg-cream">
      {/* Visual composition grid */}
      <div
        className={cn(
          "grid gap-px bg-taupe border-b border-taupe",
          visualPieces.length <= 2 ? "grid-cols-2" : "grid-cols-2"
        )}
      >
        {visualPieces.map((piece) => {
          const ownedItem = piece.wardrobeItemId
            ? wardrobe.find((w) => w.id === piece.wardrobeItemId)
            : undefined;
          const product = piece.productId
            ? findProductById(piece.productId)
            : undefined;

          return (
            <div
              key={piece.id}
              className="relative aspect-[4/5] overflow-hidden bg-sand"
            >
              {ownedItem ? (
                <WardrobeThumb item={ownedItem} />
              ) : product ? (
                <Image
                  src={product.image}
                  alt={product.name}
                  fill
                  sizes="(max-width: 768px) 50vw, 24vw"
                  className="object-cover"
                />
              ) : (
                <div
                  className="flex h-full w-full flex-col items-center justify-center p-3 text-center"
                  style={{
                    backgroundColor: piece.colorHex,
                    color:
                      piece.colorHex === "#f5f1ed" || piece.colorHex === "#dad2bc"
                        ? "#252323"
                        : "#f5f1ed",
                  }}
                >
                  <span className="font-mono text-[0.58rem] uppercase tracking-[0.1em] opacity-75">
                    {piece.role}
                  </span>
                  <span className="mt-1 text-[0.72rem] leading-tight line-clamp-3">
                    {piece.label}
                  </span>
                </div>
              )}

              <span
                className={cn(
                  "absolute top-2 left-2 px-1.5 py-0.5 font-mono text-[0.58rem] uppercase tracking-[0.06em]",
                  piece.source === "owned"
                    ? "bg-ink text-cream"
                    : "bg-cream/95 text-ink border border-taupe"
                )}
              >
                {piece.source === "owned" ? "owned" : "need"}
              </span>
            </div>
          );
        })}
      </div>

      {/* Content */}
      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="font-mono text-[0.65rem] uppercase tracking-[0.1em] text-slate">
              {outfit.aesthetic} · {outfit.occasion}
            </p>
            <h2 className="mt-1 text-[1.15rem] font-semibold text-ink leading-snug">
              {outfit.title}
            </h2>
          </div>

          <button
            type="button"
            onClick={onToggleSave}
            aria-label={saved ? "Unsave outfit" : "Save outfit"}
            aria-pressed={saved}
            className={cn(
              "flex h-9 w-9 shrink-0 items-center justify-center rounded-full border transition-colors cursor-pointer",
              saved
                ? "border-ink bg-ink text-cream"
                : "border-taupe text-ink hover:border-ink"
            )}
          >
            <Bookmark
              className={cn("h-4 w-4", saved ? "fill-cream" : "")}
              strokeWidth={1.7}
            />
          </button>
        </div>

        {/* Owned vs missing summary */}
        <div className="mt-3 flex flex-wrap items-center gap-2 font-mono text-[0.68rem]">
          <span className="bg-sand px-2 py-0.5 text-ink">
            {outfit.ownedCount} owned
          </span>
          {outfit.missingCount > 0 ? (
            <span className="border border-taupe px-2 py-0.5 text-slate">
              {outfit.missingCount} suggested
            </span>
          ) : (
            <span className="border border-ink px-2 py-0.5 text-ink">
              100% your closet
            </span>
          )}
          <span className="ml-auto inline-flex items-center gap-1.5 text-slate">
            <span className="flex -space-x-1">
              {outfit.colorCompatibility.paletteHexes.map((hex, i) => (
                <span
                  key={`${hex}-${i}`}
                  aria-hidden="true"
                  className="h-3 w-3 rounded-full border border-cream"
                  style={{ backgroundColor: hex }}
                />
              ))}
            </span>
            {outfit.colorCompatibility.score}% match
          </span>
        </div>

        <p className="mt-3 text-[0.86rem] leading-[1.5] text-ink/90">
          {outfit.whyItWorks}
        </p>

        {/* Piece list */}
        <ul className="mt-3.5 space-y-1.5 border-t border-dashed border-taupe pt-3 text-[0.8rem]">
          {outfit.pieces.map((p) => (
            <li
              key={p.id}
              className="flex items-baseline justify-between gap-2"
            >
              <span className="text-ink truncate">
                <span className="text-slate text-[0.72rem] mr-1.5">
                  {p.role}:
                </span>
                {p.label}
              </span>
              <span
                className={cn(
                  "font-mono text-[0.6rem] uppercase shrink-0",
                  p.source === "owned" ? "text-ink" : "text-error"
                )}
              >
                {p.source === "owned"
                  ? "owned"
                  : p.productId
                    ? "missing"
                    : "tip"}
              </span>
            </li>
          ))}
        </ul>

        <p className="mt-3 text-[0.76rem] italic text-slate">
          {outfit.colorCompatibility.label} · {outfit.stylingTips[0]}
        </p>

        {/* Actions */}
        <div className="mt-auto pt-4 flex flex-wrap gap-2">
          <Button variant="outline" size="sm" onClick={onView} className="flex-1">
            <Eye className="h-3.5 w-3.5" />
            view outfit
          </Button>
          {outfit.missingProductIds.length > 0 ? (
            <Button size="sm" onClick={onShopMissing} className="flex-1">
              <ShoppingBag className="h-3.5 w-3.5" />
              shop missing ({outfit.missingProductIds.length})
            </Button>
          ) : null}
        </div>
      </div>
    </article>
  );
}
