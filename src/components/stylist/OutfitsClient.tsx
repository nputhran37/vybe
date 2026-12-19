"use client";

import React, { useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, RefreshCw, ShoppingBag, SlidersHorizontal } from "lucide-react";
import { findProductById } from "@/data/catalog";
import { formatINR, getDiscountPercent } from "@/lib/format";
import { generateOutfitRecommendations } from "@/lib/stylistEngine";
import type { OutfitRecommendation } from "@/types/stylist";
import { useHasHydrated, useVybeStore } from "@/store/useStore";
import { useStylistStore } from "@/store/useStylistStore";
import { PageShell } from "@/components/layout/PageShell";
import { OutfitCard } from "@/components/stylist/OutfitCard";
import { WardrobeThumb } from "@/components/stylist/WardrobeThumb";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";

export function OutfitDetailDialog({
  outfit,
  onClose,
}: {
  outfit: OutfitRecommendation | null;
  onClose: () => void;
}) {
  const router = useRouter();
  const wardrobe = useStylistStore((s) => s.wardrobe);
  const addToBag = useVybeStore((s) => s.addToBag);
  const showToast = useVybeStore((s) => s.showToast);
  const [pickedVariants, setPickedVariants] = useState<Record<string, string>>(
    {}
  );

  const missingProducts = useMemo(() => {
    if (!outfit) return [];
    return outfit.missingProductIds
      .map((id) => findProductById(id))
      .filter((p): p is NonNullable<typeof p> => Boolean(p));
  }, [outfit]);

  const handleAddSingle = (productId: string) => {
    const product = findProductById(productId);
    if (!product) return;
    const variantId = pickedVariants[productId] ?? product.variants[0]?.id;
    addToBag(product, variantId);
  };

  const handleShopCompleteLook = () => {
    if (missingProducts.length === 0) return;
    for (const product of missingProducts) {
      const variantId = pickedVariants[product.id] ?? product.variants[0]?.id;
      addToBag(product, variantId);
    }
    showToast(
      `Added ${missingProducts.length} missing piece${
        missingProducts.length === 1 ? "" : "s"
      } to your bag`
    );
    onClose();
    router.push("/bag");
  };

  return (
    <Dialog
      open={Boolean(outfit)}
      onClose={onClose}
      title={outfit?.title ?? "Outfit details"}
      description={
        outfit
          ? `${outfit.aesthetic} · ${outfit.occasion} · ${outfit.colorCompatibility.score}% colour match`
          : undefined
      }
      className="max-w-2xl"
    >
      {outfit ? (
        <div className="space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-[0.86rem]">
            <div className="border border-taupe/70 bg-sand/30 p-3.5">
              <p className="font-mono text-[0.64rem] uppercase tracking-[0.1em] text-slate mb-1">
                Why it works
              </p>
              <p className="text-ink leading-relaxed">{outfit.whyItWorks}</p>
            </div>
            <div className="border border-taupe/70 bg-sand/30 p-3.5">
              <p className="font-mono text-[0.64rem] uppercase tracking-[0.1em] text-slate mb-1">
                Occasion suitability
              </p>
              <p className="text-ink leading-relaxed">
                {outfit.occasionSuitability}
              </p>
            </div>
          </div>

          {/* All pieces */}
          <div>
            <h3 className="font-mono text-[0.68rem] uppercase tracking-[0.1em] text-slate mb-2.5">
              Pieces in this look
            </h3>
            <div className="divide-y divide-dashed divide-taupe border-y border-taupe/70">
              {outfit.pieces.map((piece) => {
                const ownedItem = piece.wardrobeItemId
                  ? wardrobe.find((w) => w.id === piece.wardrobeItemId)
                  : undefined;
                const product = piece.productId
                  ? findProductById(piece.productId)
                  : undefined;
                return (
                  <div
                    key={piece.id}
                    className="flex items-center justify-between gap-3 py-2.5 text-[0.86rem]"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="relative h-12 w-10 shrink-0 overflow-hidden bg-sand">
                        {ownedItem ? (
                          <WardrobeThumb item={ownedItem} />
                        ) : product ? (
                          <Image
                            src={product.image}
                            alt={product.name}
                            fill
                            sizes="40px"
                            className="object-cover"
                          />
                        ) : (
                          <div
                            className="h-full w-full"
                            style={{ backgroundColor: piece.colorHex }}
                          />
                        )}
                      </div>
                      <div className="min-w-0">
                        <div className="font-medium text-ink truncate">
                          {piece.label}
                        </div>
                        <div className="text-[0.74rem] text-slate">
                          {piece.role} · {piece.colorLabel}
                          {piece.genericNote ? ` (${piece.genericNote})` : ""}
                        </div>
                      </div>
                    </div>
                    <span className="font-mono text-[0.62rem] uppercase px-2 py-0.5 border border-taupe shrink-0">
                      {piece.source === "owned" ? "owned" : product ? "shop" : "tip"}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Styling tips */}
          <div>
            <h3 className="font-mono text-[0.68rem] uppercase tracking-[0.1em] text-slate mb-1.5">
              Styling tips
            </h3>
            <ul className="list-disc pl-4 space-y-1 text-[0.85rem] text-ink/90">
              {outfit.stylingTips.map((tip, i) => (
                <li key={i}>{tip}</li>
              ))}
            </ul>
          </div>

          {/* Shop Missing Pieces */}
          {missingProducts.length > 0 ? (
            <div className="border-t border-taupe pt-4">
              <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                <h3 className="text-[1rem] font-semibold text-ink">
                  Shop missing pieces
                </h3>
                <Button size="sm" onClick={handleShopCompleteLook}>
                  <ShoppingBag className="h-3.5 w-3.5" />
                  shop complete look
                </Button>
              </div>

              <div className="space-y-2.5">
                {missingProducts.map((product) => {
                  const chosenVariant =
                    pickedVariants[product.id] ?? product.variants[0]?.id;
                  const disc = getDiscountPercent(product.mrp, product.price);
                  return (
                    <div
                      key={product.id}
                      className="flex flex-wrap sm:flex-nowrap items-center gap-3 border border-taupe p-3 bg-cream"
                    >
                      <div className="relative h-16 w-12 shrink-0 overflow-hidden bg-sand">
                        <Image
                          src={product.image}
                          alt={product.name}
                          fill
                          sizes="48px"
                          className="object-cover"
                        />
                      </div>
                      <div className="flex-1 min-w-[150px]">
                        <div className="text-[0.72rem] italic text-slate">
                          {product.brand}
                        </div>
                        <div className="text-[0.9rem] font-medium text-ink leading-tight">
                          {product.name}
                        </div>
                        <div className="mt-0.5 flex items-baseline gap-2 text-[0.82rem]">
                          <strong className="text-ink">
                            {formatINR(product.price)}
                          </strong>
                          <span className="text-taupe line-through text-[0.74rem]">
                            {formatINR(product.mrp)}
                          </span>
                          <span className="font-mono text-[0.65rem] text-ink">
                            {disc}% off
                          </span>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <select
                          aria-label={`Select variant for ${product.name}`}
                          value={chosenVariant}
                          onChange={(e) =>
                            setPickedVariants((prev) => ({
                              ...prev,
                              [product.id]: e.target.value,
                            }))
                          }
                          className="border border-taupe bg-cream px-2 py-1.5 text-[0.78rem] text-ink focus:border-ink focus:outline-none cursor-pointer"
                        >
                          {product.variants.map((v) => (
                            <option key={v.id} value={v.id}>
                              {v.label}
                            </option>
                          ))}
                        </select>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => handleAddSingle(product.id)}
                        >
                          add
                        </Button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          ) : null}
        </div>
      ) : null}
    </Dialog>
  );
}

export function OutfitsClient() {
  const hydrated = useHasHydrated();

  const wardrobe = useStylistStore((s) => s.wardrobe);
  const preferences = useStylistStore((s) => s.preferences);
  const currentBatch = useStylistStore((s) => s.currentBatch);
  const savedOutfits = useStylistStore((s) => s.savedOutfits);
  const setCurrentBatch = useStylistStore((s) => s.setCurrentBatch);
  const toggleSaveOutfit = useStylistStore((s) => s.toggleSaveOutfit);
  const showToast = useVybeStore((s) => s.showToast);

  const [selectedOutfit, setSelectedOutfit] =
    useState<OutfitRecommendation | null>(null);

  const handleRegenerate = () => {
    const nextSeed = (currentBatch?.seed ?? 0) + 1;
    const outfits = generateOutfitRecommendations(
      wardrobe,
      preferences,
      nextSeed
    );
    setCurrentBatch({
      id: `batch-${Date.now()}`,
      createdAt: new Date().toISOString(),
      preferences: { ...preferences },
      outfits,
      seed: nextSeed,
    });
    showToast("Fresh outfit combinations generated");
  };

  const handleSave = (outfit: OutfitRecommendation) => {
    const added = toggleSaveOutfit(outfit);
    showToast(added ? "Saved to Saved Outfits" : "Removed from Saved Outfits");
  };

  const outfits = hydrated ? currentBatch?.outfits ?? [] : [];

  return (
    <PageShell screen="outfits">
      <div className="mx-auto max-w-[1180px] px-[clamp(16px,4vw,40px)] py-9 pb-16">
        <div className="flex flex-wrap items-end justify-between gap-4 pb-5 border-b border-taupe">
          <div>
            <p className="font-mono text-[0.68rem] uppercase tracking-[0.14em] text-slate mb-1.5">
              Step 4 · Personalised Looks
            </p>
            <h1 className="text-[clamp(1.8rem,4vw,2.6rem)] font-semibold leading-tight text-ink">
              Recommended outfits
            </h1>
            {currentBatch ? (
              <p className="mt-1 text-[0.9rem] text-slate">
                Tailored for{" "}
                <strong className="text-ink font-medium">
                  {currentBatch.preferences.occasion}
                </strong>{" "}
                ·{" "}
                <strong className="text-ink font-medium">
                  {currentBatch.preferences.aesthetic}
                </strong>{" "}
                aesthetic. Owned pieces are prioritised first.
              </p>
            ) : null}
          </div>

          <div className="flex flex-wrap gap-2.5">
            <Link href="/style">
              <Button variant="outline">
                <SlidersHorizontal className="h-4 w-4" />
                edit preferences
              </Button>
            </Link>
            <Button onClick={handleRegenerate}>
              <RefreshCw className="h-4 w-4" />
              try another combination
            </Button>
          </div>
        </div>

        {!hydrated ? (
          <div className="mt-7 grid grid-cols-1 md:grid-cols-2 gap-6">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="h-96 vybe-skel" />
            ))}
          </div>
        ) : outfits.length === 0 ? (
          <div className="mt-12 border border-taupe bg-cream px-6 py-16 text-center">
            <h2 className="text-[1.4rem] font-semibold text-ink">
              No recommendations yet
            </h2>
            <p className="mt-2 text-[0.92rem] text-slate max-w-[44ch] mx-auto">
              Start by uploading photos, describing an item, or picking your
              occasion and aesthetic.
            </p>
            <div className="mt-6 flex flex-wrap justify-center gap-3">
              <Link href="/style">
                <Button>
                  set styling preferences
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </Link>
              <Link href="/describe">
                <Button variant="outline">describe an item</Button>
              </Link>
            </div>
          </div>
        ) : (
          <div className="mt-7 grid grid-cols-1 md:grid-cols-2 gap-6">
            {outfits.map((outfit) => (
              <OutfitCard
                key={outfit.id}
                outfit={outfit}
                wardrobe={wardrobe}
                saved={savedOutfits.some((s) => s.id === outfit.id)}
                onToggleSave={() => handleSave(outfit)}
                onView={() => setSelectedOutfit(outfit)}
                onShopMissing={() => setSelectedOutfit(outfit)}
              />
            ))}
          </div>
        )}
      </div>

      <OutfitDetailDialog
        outfit={selectedOutfit}
        onClose={() => setSelectedOutfit(null)}
      />
    </PageShell>
  );
}
