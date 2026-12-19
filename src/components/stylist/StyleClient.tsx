"use client";

import React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, Check, Sparkles } from "lucide-react";
import {
  AESTHETICS,
  COLOR_OPTIONS,
  FIT_OPTIONS,
  GENDER_OPTIONS,
  MODESTY_OPTIONS,
  OCCASIONS,
  WEATHER_OPTIONS,
  type FitOption,
  type ModestyOption,
  type WeatherOption,
} from "@/types/stylist";
import { generateOutfitRecommendations } from "@/lib/stylistEngine";
import { useHasHydrated, useVybeStore } from "@/store/useStore";
import { useStylistStore } from "@/store/useStylistStore";
import { PageShell } from "@/components/layout/PageShell";
import { WardrobeThumb } from "@/components/stylist/WardrobeThumb";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export function StyleClient() {
  const router = useRouter();
  const hydrated = useHasHydrated();

  const wardrobe = useStylistStore((s) => s.wardrobe);
  const preferences = useStylistStore((s) => s.preferences);
  const updatePreferences = useStylistStore((s) => s.updatePreferences);
  const togglePreferredColor = useStylistStore((s) => s.togglePreferredColor);
  const toggleFocusItem = useStylistStore((s) => s.toggleFocusItem);
  const setCurrentBatch = useStylistStore((s) => s.setCurrentBatch);
  const showToast = useVybeStore((s) => s.showToast);

  const handleGenerate = () => {
    const seed = Math.floor(Math.random() * 100);
    const outfits = generateOutfitRecommendations(wardrobe, preferences, seed);
    setCurrentBatch({
      id: `batch-${Date.now()}`,
      createdAt: new Date().toISOString(),
      preferences: { ...preferences },
      outfits,
      seed,
    });
    showToast(`Created ${outfits.length} personalised looks`);
    router.push("/outfits");
  };

  return (
    <PageShell screen="style">
      <div className="mx-auto max-w-[960px] px-[clamp(16px,4vw,40px)] py-9 pb-20">
        <div className="pb-5 border-b border-taupe flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="font-mono text-[0.68rem] uppercase tracking-[0.14em] text-slate mb-1.5">
              Step 3 · Styling Brief
            </p>
            <h1 className="text-[clamp(1.8rem,4vw,2.6rem)] font-semibold leading-tight text-ink">
              What are you dressing for?
            </h1>
            <p className="mt-1 text-[0.9rem] text-slate">
              Your closet comes first.
            </p>
          </div>
          {hydrated && wardrobe.length === 0 ? (
            <Link href="/describe">
              <Button variant="outline">add a wardrobe item first</Button>
            </Link>
          ) : null}
        </div>

        <div className="mt-7 space-y-6">
          {/* Active wardrobe items */}
          {hydrated && wardrobe.length > 0 ? (
            <section className="border border-taupe bg-cream p-5">
              <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                <div>
                  <h2 className="text-[1rem] font-semibold text-ink">
                    Pieces from your wardrobe
                  </h2>
                  <p className="text-[0.78rem] text-slate">
                    Tap to focus on specific items, or leave unselected to use
                    everything ({wardrobe.length}).
                  </p>
                </div>
                {preferences.focusItemIds.length > 0 ? (
                  <button
                    type="button"
                    onClick={() => updatePreferences({ focusItemIds: [] })}
                    className="text-[0.78rem] text-ink underline underline-offset-2 hover:text-slate cursor-pointer"
                  >
                    use all items
                  </button>
                ) : null}
              </div>

              <div className="flex gap-2.5 overflow-x-auto pb-1">
                {wardrobe.map((item) => {
                  const selected = preferences.focusItemIds.includes(item.id);
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => toggleFocusItem(item.id)}
                      aria-pressed={selected}
                      className={cn(
                        "relative flex w-[104px] shrink-0 flex-col border text-left transition-colors cursor-pointer",
                        selected ? "border-ink ring-1 ring-ink" : "border-taupe/70 hover:border-ink"
                      )}
                    >
                      <div className="relative aspect-[4/5] w-full overflow-hidden bg-sand">
                        <WardrobeThumb item={item} />
                        {selected ? (
                          <span className="absolute top-1.5 right-1.5 flex h-5 w-5 items-center justify-center rounded-full bg-ink text-cream">
                            <Check className="h-3 w-3" />
                          </span>
                        ) : null}
                      </div>
                      <span className="truncate px-2 py-1.5 text-[0.72rem] text-ink bg-cream">
                        {item.itemType}
                      </span>
                    </button>
                  );
                })}
              </div>
            </section>
          ) : null}

          {/* Styling For (Gender) */}
          <section className="border border-taupe bg-cream p-5">
            <h2 className="font-mono text-[0.7rem] uppercase tracking-[0.12em] text-slate mb-3">
              Styling for
            </h2>
            <div className="flex flex-wrap gap-2">
              {GENDER_OPTIONS.map((g) => (
                <button
                  key={g}
                  type="button"
                  onClick={() => updatePreferences({ gender: g })}
                  aria-pressed={(preferences.gender ?? "Unisex") === g}
                  className={cn(
                    "rounded-full border px-4 py-2 text-[0.86rem] transition-colors cursor-pointer",
                    (preferences.gender ?? "Unisex") === g
                      ? "border-ink bg-ink text-cream"
                      : "border-taupe text-ink hover:border-ink"
                  )}
                >
                  {g}
                </button>
              ))}
            </div>
          </section>

          {/* Occasion */}
          <section className="border border-taupe bg-cream p-5">
            <h2 className="font-mono text-[0.7rem] uppercase tracking-[0.12em] text-slate mb-3">
              Occasion
            </h2>
            <div className="flex flex-wrap gap-2">
              {OCCASIONS.map((occ) => (
                <button
                  key={occ}
                  type="button"
                  onClick={() => updatePreferences({ occasion: occ })}
                  aria-pressed={preferences.occasion === occ}
                  className={cn(
                    "rounded-full border px-4 py-2 text-[0.86rem] transition-colors cursor-pointer",
                    preferences.occasion === occ
                      ? "border-ink bg-ink text-cream"
                      : "border-taupe text-ink hover:border-ink"
                  )}
                >
                  {occ}
                </button>
              ))}
            </div>
          </section>

          {/* Aesthetic */}
          <section className="border border-taupe bg-cream p-5">
            <h2 className="font-mono text-[0.7rem] uppercase tracking-[0.12em] text-slate mb-3">
              Preferred aesthetic
            </h2>
            <div className="flex flex-wrap gap-2">
              {AESTHETICS.map((aes) => (
                <button
                  key={aes}
                  type="button"
                  onClick={() => updatePreferences({ aesthetic: aes })}
                  aria-pressed={preferences.aesthetic === aes}
                  className={cn(
                    "rounded-full border px-4 py-2 text-[0.86rem] transition-colors cursor-pointer",
                    preferences.aesthetic === aes
                      ? "border-ink bg-ink text-cream"
                      : "border-taupe text-ink hover:border-ink"
                  )}
                >
                  {aes}
                </button>
              ))}
            </div>
          </section>

          {/* Optional preferences */}
          <section className="border border-taupe bg-cream p-5 space-y-5">
            <h2 className="font-mono text-[0.7rem] uppercase tracking-[0.12em] text-slate">
              Optional preferences
            </h2>

            <div>
              <p className="text-[0.82rem] text-ink mb-2">Preferred colours</p>
              <div className="flex flex-wrap gap-2.5">
                {COLOR_OPTIONS.map((c) => {
                  const active = preferences.preferredColors.includes(c.id);
                  return (
                    <button
                      key={c.id}
                      type="button"
                      onClick={() => togglePreferredColor(c.id)}
                      aria-pressed={active}
                      className={cn(
                        "inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-[0.78rem] transition-colors cursor-pointer",
                        active
                          ? "border-ink bg-ink text-cream"
                          : "border-taupe text-ink hover:border-ink"
                      )}
                    >
                      <span
                        aria-hidden="true"
                        className="h-3 w-3 rounded-full border border-ink/25"
                        style={{ backgroundColor: c.hex }}
                      />
                      {c.label}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label
                  htmlFor="pref-fit"
                  className="block text-[0.8rem] text-ink mb-1.5"
                >
                  Preferred fit
                </label>
                <select
                  id="pref-fit"
                  value={preferences.preferredFit}
                  onChange={(e) =>
                    updatePreferences({
                      preferredFit: e.target.value as FitOption | "Any",
                    })
                  }
                  className="w-full border border-taupe bg-cream px-3 py-2 text-[0.88rem] text-ink focus:border-ink focus:outline-none cursor-pointer"
                >
                  <option value="Any">Any fit</option>
                  {FIT_OPTIONS.map((f) => (
                    <option key={f} value={f}>
                      {f}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="pref-weather"
                  className="block text-[0.8rem] text-ink mb-1.5"
                >
                  Weather suitability
                </label>
                <select
                  id="pref-weather"
                  value={preferences.weather}
                  onChange={(e) =>
                    updatePreferences({
                      weather: e.target.value as WeatherOption,
                    })
                  }
                  className="w-full border border-taupe bg-cream px-3 py-2 text-[0.88rem] text-ink focus:border-ink focus:outline-none cursor-pointer"
                >
                  {WEATHER_OPTIONS.map((w) => (
                    <option key={w} value={w}>
                      {w === "Any" ? "Any weather" : w}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="pref-modesty"
                  className="block text-[0.8rem] text-ink mb-1.5"
                >
                  Coverage preference
                </label>
                <select
                  id="pref-modesty"
                  value={preferences.modesty}
                  onChange={(e) =>
                    updatePreferences({
                      modesty: e.target.value as ModestyOption,
                    })
                  }
                  className="w-full border border-taupe bg-cream px-3 py-2 text-[0.88rem] text-ink focus:border-ink focus:outline-none cursor-pointer"
                >
                  {MODESTY_OPTIONS.map((m) => (
                    <option key={m} value={m}>
                      {m}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </section>

          <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
            <p className="text-[0.82rem] text-slate">
              {hydrated && wardrobe.length > 0
                ? `Prioritising ${
                    preferences.focusItemIds.length || wardrobe.length
                  } owned piece${
                    (preferences.focusItemIds.length || wardrobe.length) === 1
                      ? ""
                      : "s"
                  } first.`
                : "No wardrobe items yet — we can still generate starter looks using the VYBE catalogue."}
            </p>
            <Button size="lg" onClick={handleGenerate}>
              <Sparkles className="h-4 w-4" />
              generate my outfits
              <ArrowRight className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </div>
    </PageShell>
  );
}
