"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, Clock, Bookmark } from "lucide-react";
import { formatDateTime } from "@/lib/format";
import type { OutfitRecommendation } from "@/types/stylist";
import { useHasHydrated, useVybeStore } from "@/store/useStore";
import { useStylistStore } from "@/store/useStylistStore";
import { PageShell } from "@/components/layout/PageShell";
import { OutfitCard } from "@/components/stylist/OutfitCard";
import { OutfitDetailDialog } from "@/components/stylist/OutfitsClient";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export function SavedClient() {
  const router = useRouter();
  const hydrated = useHasHydrated();

  const wardrobe = useStylistStore((s) => s.wardrobe);
  const savedOutfits = useStylistStore((s) => s.savedOutfits);
  const history = useStylistStore((s) => s.history);
  const removeSavedOutfit = useStylistStore((s) => s.removeSavedOutfit);
  const loadHistoryBatch = useStylistStore((s) => s.loadHistoryBatch);
  const showToast = useVybeStore((s) => s.showToast);

  const [tab, setTab] = useState<"saved" | "history">("saved");
  const [selectedOutfit, setSelectedOutfit] =
    useState<OutfitRecommendation | null>(null);

  const handleOpenBatch = (batchId: string) => {
    loadHistoryBatch(batchId);
    router.push("/outfits");
  };

  return (
    <PageShell screen="saved">
      <div className="mx-auto max-w-[1180px] px-[clamp(16px,4vw,40px)] py-9 pb-16">
        <div className="flex flex-wrap items-end justify-between gap-4 pb-5 border-b border-taupe">
          <div>
            <p className="font-mono text-[0.68rem] uppercase tracking-[0.14em] text-slate mb-1.5">
              Your Archive
            </p>
            <h1 className="text-[clamp(1.8rem,4vw,2.6rem)] font-semibold leading-tight text-ink">
              Saved Outfits &amp; History
            </h1>
          </div>
          <Link href="/style">
            <Button>
              create new looks
              <ArrowRight className="h-4 w-4" />
            </Button>
          </Link>
        </div>

        {/* Tabs */}
        <div
          role="tablist"
          aria-label="Saved outfits and history"
          className="mt-5 flex border-b border-taupe"
        >
          <button
            type="button"
            role="tab"
            aria-selected={tab === "saved"}
            onClick={() => setTab("saved")}
            className={cn(
              "mr-6 inline-flex items-center gap-1.5 border-b-2 py-2.5 text-[0.88rem] transition-colors cursor-pointer",
              tab === "saved"
                ? "border-ink font-semibold text-ink"
                : "border-transparent text-slate hover:text-ink"
            )}
          >
            <Bookmark className="h-3.5 w-3.5" />
            Saved ({hydrated ? savedOutfits.length : 0})
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tab === "history"}
            onClick={() => setTab("history")}
            className={cn(
              "inline-flex items-center gap-1.5 border-b-2 py-2.5 text-[0.88rem] transition-colors cursor-pointer",
              tab === "history"
                ? "border-ink font-semibold text-ink"
                : "border-transparent text-slate hover:text-ink"
            )}
          >
            <Clock className="h-3.5 w-3.5" />
            Outfit History ({hydrated ? history.length : 0})
          </button>
        </div>

        {tab === "saved" ? (
          !hydrated ? (
            <div className="mt-6 h-72 vybe-skel" />
          ) : savedOutfits.length === 0 ? (
            <div className="mt-10 border border-taupe bg-cream px-6 py-16 text-center">
              <h2 className="text-[1.35rem] font-semibold text-ink">
                No saved outfits yet
              </h2>
              <p className="mt-2 text-[0.9rem] text-slate max-w-[42ch] mx-auto">
                Tap the bookmark icon on any recommended look to revisit it
                anytime.
              </p>
              <Link href="/style" className="inline-block mt-5">
                <Button>generate outfits</Button>
              </Link>
            </div>
          ) : (
            <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-6">
              {savedOutfits.map((outfit) => (
                <OutfitCard
                  key={outfit.id}
                  outfit={outfit}
                  wardrobe={wardrobe}
                  saved
                  onToggleSave={() => {
                    removeSavedOutfit(outfit.id);
                    showToast("Removed from Saved Outfits");
                  }}
                  onView={() => setSelectedOutfit(outfit)}
                  onShopMissing={() => setSelectedOutfit(outfit)}
                />
              ))}
            </div>
          )
        ) : !hydrated ? (
          <div className="mt-6 h-48 vybe-skel" />
        ) : history.length === 0 ? (
          <div className="mt-10 border border-taupe bg-cream px-6 py-16 text-center">
            <h2 className="text-[1.35rem] font-semibold text-ink">
              No outfit history yet
            </h2>
            <p className="mt-2 text-[0.9rem] text-slate">
              Previously generated recommendation sets will appear here.
            </p>
          </div>
        ) : (
          <div className="mt-6 space-y-3">
            {history.map((batch) => (
              <div
                key={batch.id}
                className="flex flex-wrap items-center justify-between gap-4 border border-taupe bg-cream p-5"
              >
                <div>
                  <div className="text-[1rem] font-semibold text-ink">
                    {batch.preferences.aesthetic} ·{" "}
                    {batch.preferences.occasion}
                  </div>
                  <div className="mt-1 font-mono text-[0.7rem] text-slate">
                    {formatDateTime(batch.createdAt)} · {batch.outfits.length}{" "}
                    outfits generated
                  </div>
                </div>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => handleOpenBatch(batch.id)}
                >
                  reopen looks
                </Button>
              </div>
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
