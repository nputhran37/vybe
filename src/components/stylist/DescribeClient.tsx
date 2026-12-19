"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, Camera, Plus } from "lucide-react";
import {
  AESTHETICS,
  COLOR_OPTIONS,
  FIT_OPTIONS,
  GENDER_OPTIONS,
  PATTERN_OPTIONS,
  WARDROBE_CATEGORIES,
  type Aesthetic,
  type FitOption,
  type PatternOption,
  type WardrobeCategory,
  type WardrobeItem,
} from "@/types/stylist";
import { getColorMeta } from "@/lib/stylistEngine";
import { useStylistStore } from "@/store/useStylistStore";
import { useVybeStore } from "@/store/useStore";
import { PageShell } from "@/components/layout/PageShell";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const QUICK_EXAMPLES: Array<{
  label: string;
  category: WardrobeCategory;
  itemType: string;
  color: string;
  pattern: PatternOption;
  fit: FitOption;
  style: Aesthetic;
}> = [
  {
    label: "Dark blue wide-leg jeans",
    category: "Bottoms",
    itemType: "Wide-leg jeans",
    color: "dark-blue",
    pattern: "Solid",
    fit: "Wide-leg",
    style: "Casual",
  },
  {
    label: "White fitted crop top",
    category: "Tops",
    itemType: "Fitted crop top",
    color: "white",
    pattern: "Solid",
    fit: "Fitted",
    style: "Minimal",
  },
  {
    label: "Beige oversized linen shirt",
    category: "Tops",
    itemType: "Oversized linen shirt",
    color: "beige",
    pattern: "Textured",
    fit: "Oversized",
    style: "Old Money",
  },
  {
    label: "Black structured blazer",
    category: "Outerwear",
    itemType: "Structured wool blazer",
    color: "black",
    pattern: "Solid",
    fit: "Regular",
    style: "Chic",
  },
  {
    label: "Taupe slip dress",
    category: "Dresses",
    itemType: "Slip column dress",
    color: "taupe",
    pattern: "Solid",
    fit: "Fitted",
    style: "Chic",
  },
];

export function DescribeClient() {
  const router = useRouter();
  const addWardrobeItem = useStylistStore((s) => s.addWardrobeItem);
  const updatePreferences = useStylistStore((s) => s.updatePreferences);
  const currentGender = useStylistStore((s) => s.preferences.gender ?? "Unisex");
  const showToast = useVybeStore((s) => s.showToast);

  const [category, setCategory] = useState<WardrobeCategory>("Bottoms");
  const [itemType, setItemType] = useState("Wide-leg jeans");
  const [color, setColor] = useState("dark-blue");
  const [pattern, setPattern] = useState<PatternOption>("Solid");
  const [fit, setFit] = useState<FitOption>("Wide-leg");
  const [style, setStyle] = useState<Aesthetic>("Minimal");
  const [notes, setNotes] = useState("");
  const [error, setError] = useState("");

  const applyExample = (ex: (typeof QUICK_EXAMPLES)[number]) => {
    setCategory(ex.category);
    setItemType(ex.itemType);
    setColor(ex.color);
    setPattern(ex.pattern);
    setFit(ex.fit);
    setStyle(ex.style);
    setError("");
  };

  const createItem = (): WardrobeItem | null => {
    if (itemType.trim().length < 2) {
      setError("Please describe the item type (e.g. wide-leg jeans, oxford shirt).");
      return null;
    }
    const colorMeta = getColorMeta(color);
    const newItem: WardrobeItem = {
      id: `w-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      name: `${colorMeta.label} ${itemType.trim()}`,
      itemType: itemType.trim(),
      category,
      color: colorMeta.id,
      colorLabel: colorMeta.label,
      pattern,
      fit,
      style,
      notes: notes.trim() || undefined,
      source: "described",
      hasImage: false,
      createdAt: new Date().toISOString(),
    };
    addWardrobeItem(newItem);
    return newItem;
  };

  const handleSaveAndStyle = (e: React.FormEvent) => {
    e.preventDefault();
    const created = createItem();
    if (!created) return;
    updatePreferences({ aesthetic: style, focusItemIds: [created.id] });
    showToast(`Saved "${created.name}" to your wardrobe`);
    router.push("/style");
  };

  const handleAddAnother = () => {
    const created = createItem();
    if (!created) return;
    showToast(`Added "${created.name}" — describe another piece`);
    setItemType("");
    setNotes("");
    setError("");
  };

  const previewColor = getColorMeta(color);

  return (
    <PageShell screen="describe">
      <div className="mx-auto max-w-[920px] px-[clamp(16px,4vw,40px)] py-9 pb-16">
        <div className="flex flex-wrap items-end justify-between gap-4 pb-5 border-b border-taupe">
          <div>
            <p className="font-mono text-[0.68rem] uppercase tracking-[0.14em] text-slate mb-1.5">
              Step 2B · Manual Input
            </p>
            <h1 className="text-[clamp(1.8rem,4vw,2.6rem)] font-semibold leading-tight text-ink">
              Describe an item
            </h1>
            <p className="mt-1 text-[0.9rem] text-slate">
              No photos needed.
            </p>
          </div>
          <Link href="/wardrobe">
            <Button variant="outline">
              <Camera className="h-4 w-4" />
              upload photos instead
            </Button>
          </Link>
        </div>

        {/* Quick presets */}
        <div className="mt-6">
          <p className="font-mono text-[0.68rem] uppercase tracking-[0.1em] text-slate mb-2">
            Quick examples
          </p>
          <div className="flex flex-wrap gap-2">
            {QUICK_EXAMPLES.map((ex) => (
              <button
                key={ex.label}
                type="button"
                onClick={() => applyExample(ex)}
                className="rounded-full border border-taupe px-3.5 py-1.5 text-[0.8rem] text-ink transition-colors hover:border-ink hover:bg-sand/50 cursor-pointer"
              >
                {ex.label}
              </button>
            ))}
          </div>
        </div>

        <form
          onSubmit={handleSaveAndStyle}
          className="mt-7 grid grid-cols-1 lg:grid-cols-[1.45fr_1fr] gap-8 items-start"
          noValidate
        >
          <div className="space-y-5 border border-taupe bg-cream p-6">
            {/* Gender */}
            <div>
              <span className="block font-mono text-[0.7rem] uppercase tracking-[0.1em] text-slate mb-2">
                Styling for
              </span>
              <div className="flex flex-wrap gap-2">
                {GENDER_OPTIONS.map((g) => (
                  <button
                    key={g}
                    type="button"
                    onClick={() => updatePreferences({ gender: g })}
                    aria-pressed={currentGender === g}
                    className={cn(
                      "rounded-full border px-3.5 py-1.5 text-[0.8rem] transition-colors cursor-pointer",
                      currentGender === g
                        ? "border-ink bg-ink text-cream"
                        : "border-taupe text-ink hover:border-ink"
                    )}
                  >
                    {g}
                  </button>
                ))}
              </div>
            </div>

            {/* Category */}
            <div>
              <span className="block font-mono text-[0.7rem] uppercase tracking-[0.1em] text-slate mb-2">
                Category
              </span>
              <div className="flex flex-wrap gap-2">
                {WARDROBE_CATEGORIES.map((c) => (
                  <button
                    key={c}
                    type="button"
                    onClick={() => setCategory(c)}
                    aria-pressed={category === c}
                    className={cn(
                      "rounded-full border px-3.5 py-1.5 text-[0.82rem] transition-colors cursor-pointer",
                      category === c
                        ? "border-ink bg-ink text-cream"
                        : "border-taupe text-ink hover:border-ink"
                    )}
                  >
                    {c}
                  </button>
                ))}
              </div>
            </div>

            {/* Item Type */}
            <div>
              <label
                htmlFor="describe-item-type"
                className="block font-mono text-[0.7rem] uppercase tracking-[0.1em] text-slate mb-1.5"
              >
                Item type
              </label>
              <input
                id="describe-item-type"
                type="text"
                value={itemType}
                onChange={(e) => {
                  setItemType(e.target.value);
                  if (error) setError("");
                }}
                placeholder="e.g. wide-leg jeans, oversized shirt, crop top"
                className="w-full border border-taupe bg-transparent px-3.5 py-2.5 text-[0.94rem] text-ink placeholder:text-slate/60 focus:border-ink focus:outline-none"
              />
              {error ? (
                <p role="alert" className="mt-1.5 text-[0.78rem] text-error">
                  {error}
                </p>
              ) : null}
            </div>

            {/* Colour */}
            <div>
              <span className="block font-mono text-[0.7rem] uppercase tracking-[0.1em] text-slate mb-2">
                Colour — <strong className="text-ink font-normal">{previewColor.label}</strong>
              </span>
              <div className="flex flex-wrap gap-2.5">
                {COLOR_OPTIONS.map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setColor(opt.id)}
                    aria-label={opt.label}
                    aria-pressed={color === opt.id}
                    title={opt.label}
                    className={cn(
                      "h-8 w-8 rounded-full border border-ink/25 transition-transform hover:scale-110 cursor-pointer",
                      color === opt.id
                        ? "outline-2 outline-ink outline-offset-2"
                        : ""
                    )}
                    style={{ backgroundColor: opt.hex }}
                  />
                ))}
              </div>
            </div>

            {/* Pattern & Fit */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label
                  htmlFor="describe-pattern"
                  className="block font-mono text-[0.7rem] uppercase tracking-[0.1em] text-slate mb-1.5"
                >
                  Pattern
                </label>
                <select
                  id="describe-pattern"
                  value={pattern}
                  onChange={(e) => setPattern(e.target.value as PatternOption)}
                  className="w-full border border-taupe bg-cream px-3 py-2.5 text-[0.9rem] text-ink focus:border-ink focus:outline-none cursor-pointer"
                >
                  {PATTERN_OPTIONS.map((p) => (
                    <option key={p} value={p}>
                      {p}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="describe-fit"
                  className="block font-mono text-[0.7rem] uppercase tracking-[0.1em] text-slate mb-1.5"
                >
                  Fit
                </label>
                <select
                  id="describe-fit"
                  value={fit}
                  onChange={(e) => setFit(e.target.value as FitOption)}
                  className="w-full border border-taupe bg-cream px-3 py-2.5 text-[0.9rem] text-ink focus:border-ink focus:outline-none cursor-pointer"
                >
                  {FIT_OPTIONS.map((f) => (
                    <option key={f} value={f}>
                      {f}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Style */}
            <div>
              <span className="block font-mono text-[0.7rem] uppercase tracking-[0.1em] text-slate mb-2">
                Vibe / style
              </span>
              <div className="flex flex-wrap gap-2">
                {AESTHETICS.map((a) => (
                  <button
                    key={a}
                    type="button"
                    onClick={() => setStyle(a)}
                    aria-pressed={style === a}
                    className={cn(
                      "rounded-full border px-3 py-1 text-[0.78rem] transition-colors cursor-pointer",
                      style === a
                        ? "border-ink bg-ink text-cream"
                        : "border-taupe text-ink hover:border-ink"
                    )}
                  >
                    {a}
                  </button>
                ))}
              </div>
            </div>

            {/* Notes */}
            <div>
              <label
                htmlFor="describe-notes"
                className="block font-mono text-[0.7rem] uppercase tracking-[0.1em] text-slate mb-1.5"
              >
                Additional description (optional)
              </label>
              <textarea
                id="describe-notes"
                rows={2}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="e.g. high-waisted, slightly cropped, soft cotton..."
                className="w-full border border-taupe bg-transparent px-3.5 py-2 text-[0.88rem] text-ink placeholder:text-slate/60 focus:border-ink focus:outline-none"
              />
            </div>

            <div className="flex flex-wrap gap-3 pt-1">
              <Button type="submit" className="flex-1 min-w-[200px]">
                save &amp; style this piece
                <ArrowRight className="h-4 w-4" />
              </Button>
              <Button
                type="button"
                variant="outline"
                onClick={handleAddAnother}
              >
                <Plus className="h-4 w-4" />
                add another
              </Button>
            </div>
          </div>

          {/* Live Ledger Swatch Card */}
          <aside className="border border-taupe bg-cream p-5 lg:sticky lg:top-24">
            <p className="font-mono text-[0.66rem] uppercase tracking-[0.12em] text-slate mb-3">
              Wardrobe Card Preview
            </p>
            <div
              className="aspect-[4/5] w-full flex flex-col items-center justify-center p-6 text-center transition-colors duration-200 border border-taupe/40"
              style={{
                backgroundColor: previewColor.hex,
                color:
                  previewColor.id === "white" ||
                  previewColor.id === "beige" ||
                  previewColor.id === "pastel-blue" ||
                  previewColor.id === "blush"
                    ? "#252323"
                    : "#f5f1ed",
              }}
            >
              <span className="font-mono text-[0.66rem] uppercase tracking-[0.14em] opacity-80">
                {category}
              </span>
              <div className="mt-2 text-[1.35rem] font-semibold leading-snug">
                {itemType.trim() || "Your piece"}
              </div>
              <div className="mt-2 text-[0.8rem] opacity-85">
                {previewColor.label} · {pattern} · {fit}
              </div>
            </div>
            <p className="mt-3 text-[0.78rem] text-slate leading-relaxed">
              This item is saved to <strong className="text-ink">My Wardrobe</strong>{" "}
              and will be prioritised first inside your outfit recommendations.
            </p>
          </aside>
        </form>
      </div>
    </PageShell>
  );
}
