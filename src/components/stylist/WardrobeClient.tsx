"use client";

import React, { useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  ImagePlus,
  Pencil,
  PenLine,
  RefreshCw,
  Trash2,
  Upload,
} from "lucide-react";
import {
  AESTHETICS,
  COLOR_OPTIONS,
  FIT_OPTIONS,
  PATTERN_OPTIONS,
  WARDROBE_CATEGORIES,
  type Aesthetic,
  type FitOption,
  type PatternOption,
  type WardrobeCategory,
  type WardrobeItem,
} from "@/types/stylist";
import { readAndResizeImage, saveWardrobeImage } from "@/lib/imageDb";
import { getColorMeta, inferAttributesFromFilename } from "@/lib/stylistEngine";
import { useHasHydrated, useVybeStore } from "@/store/useStore";
import { useStylistStore } from "@/store/useStylistStore";
import { PageShell } from "@/components/layout/PageShell";
import { WardrobeThumb } from "@/components/stylist/WardrobeThumb";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { cn } from "@/lib/utils";

export function WardrobeClient() {
  const router = useRouter();
  const hydrated = useHasHydrated();
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const replaceInputRef = useRef<HTMLInputElement | null>(null);

  const wardrobe = useStylistStore((s) => s.wardrobe);
  const addWardrobeItems = useStylistStore((s) => s.addWardrobeItems);
  const updateWardrobeItem = useStylistStore((s) => s.updateWardrobeItem);
  const deleteWardrobeItem = useStylistStore((s) => s.deleteWardrobeItem);
  const showToast = useVybeStore((s) => s.showToast);

  const [dragging, setDragging] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [filterCat, setFilterCat] = useState<string>("All");
  const [editing, setEditing] = useState<WardrobeItem | null>(null);
  const [replaceTargetId, setReplaceTargetId] = useState<string | null>(null);

  const handleFiles = async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    const imageFiles = Array.from(files).filter((f) =>
      f.type.startsWith("image/")
    );
    if (imageFiles.length === 0) {
      showToast("Please choose image files (JPG, PNG, WebP).");
      return;
    }

    setUploading(true);
    try {
      const created: WardrobeItem[] = [];
      for (const file of imageFiles) {
        const id = `w-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
        const dataUrl = await readAndResizeImage(file);
        await saveWardrobeImage(id, dataUrl);
        const inferred = inferAttributesFromFilename(file.name);
        const colorMeta = getColorMeta(inferred.color);

        created.push({
          id,
          name: inferred.itemType,
          itemType: inferred.itemType,
          category: inferred.category,
          color: colorMeta.id,
          colorLabel: colorMeta.label,
          pattern: inferred.pattern,
          fit: inferred.fit,
          style: "Minimal",
          source: "upload",
          hasImage: true,
          createdAt: new Date().toISOString(),
        });
      }

      addWardrobeItems(created);
      showToast(
        `Added ${created.length} item${created.length === 1 ? "" : "s"} — tap edit to refine attributes`
      );
    } catch {
      showToast("Could not process one of the selected images.");
    } finally {
      setUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  };

  const handleReplaceFile = async (files: FileList | null) => {
    if (!files?.[0] || !replaceTargetId) return;
    try {
      const dataUrl = await readAndResizeImage(files[0]);
      await saveWardrobeImage(replaceTargetId, dataUrl);
      updateWardrobeItem(replaceTargetId, { hasImage: true });
      showToast("Photo updated");
    } catch {
      showToast("Could not replace image.");
    } finally {
      setReplaceTargetId(null);
      if (replaceInputRef.current) replaceInputRef.current.value = "";
    }
  };

  const handleDelete = (item: WardrobeItem) => {
    deleteWardrobeItem(item.id);
    showToast(`Removed ${item.itemType} from wardrobe`);
  };

  const handleSaveEdit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    const colorMeta = getColorMeta(editing.color);
    updateWardrobeItem(editing.id, {
      ...editing,
      name: editing.itemType.trim() || editing.category,
      itemType: editing.itemType.trim() || editing.category,
      colorLabel: colorMeta.label,
    });
    setEditing(null);
    showToast("Wardrobe item updated");
  };

  const visibleItems = hydrated
    ? filterCat === "All"
      ? wardrobe
      : wardrobe.filter((item) => item.category === filterCat)
    : [];

  return (
    <PageShell screen="wardrobe">
      <div className="mx-auto max-w-[1180px] px-[clamp(16px,4vw,40px)] py-9 pb-16">
        <div className="flex flex-wrap items-end justify-between gap-4 pb-5 border-b border-taupe">
          <div>
            <p className="font-mono text-[0.68rem] uppercase tracking-[0.14em] text-slate mb-1.5">
              Step 2A · Your Closet
            </p>
            <h1 className="text-[clamp(1.8rem,4vw,2.6rem)] font-semibold leading-tight text-ink">
              My Wardrobe
            </h1>
            <p className="mt-1 text-[0.94rem] text-slate max-w-[52ch]">
              Upload photos of clothes you already own. We suggest initial tags
              locally from the filename — confirm or edit anything before
              styling.
            </p>
          </div>
          <div className="flex flex-wrap gap-2.5">
            <Link href="/describe">
              <Button variant="outline">
                <PenLine className="h-4 w-4" />
                describe an item
              </Button>
            </Link>
            <Button
              disabled={hydrated && wardrobe.length === 0}
              onClick={() => router.push("/style")}
            >
              style my wardrobe
              <ArrowRight className="h-4 w-4" />
            </Button>
          </div>
        </div>

        {/* Multi-image dropzone */}
        <section
          aria-label="Upload clothing photos"
          onDragOver={(e) => {
            e.preventDefault();
            setDragging(true);
          }}
          onDragLeave={() => setDragging(false)}
          onDrop={(e) => {
            e.preventDefault();
            setDragging(false);
            void handleFiles(e.dataTransfer.files);
          }}
          className={cn(
            "mt-6 border border-dashed p-8 text-center transition-colors",
            dragging
              ? "border-ink bg-sand/70"
              : "border-taupe bg-[#efeae0]/60 hover:border-ink"
          )}
        >
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            multiple
            className="sr-only"
            onChange={(e) => void handleFiles(e.target.files)}
            aria-label="Select multiple clothing images"
          />
          <input
            ref={replaceInputRef}
            type="file"
            accept="image/*"
            className="sr-only"
            onChange={(e) => void handleReplaceFile(e.target.files)}
            aria-label="Replace clothing image"
          />

          <Upload
            className="mx-auto h-7 w-7 text-ink/70 mb-2.5"
            strokeWidth={1.4}
          />
          <h2 className="text-[1.08rem] font-semibold text-ink">
            {uploading
              ? "Saving photos to your browser…"
              : "Drop clothing photos here, or browse"}
          </h2>
          <p className="mt-1 text-[0.83rem] text-slate">
            Select multiple JPG, PNG, or WebP files. Stored privately via
            IndexedDB so they stay after refresh.
          </p>
          <div className="mt-4 flex flex-wrap justify-center gap-3">
            <Button
              type="button"
              disabled={uploading}
              onClick={() => fileInputRef.current?.click()}
            >
              <ImagePlus className="h-4 w-4" />
              choose photos
            </Button>
          </div>
        </section>

        {/* Category filter bar */}
        {hydrated && wardrobe.length > 0 ? (
          <div className="mt-7 flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap gap-1.5" role="group" aria-label="Filter wardrobe category">
              {["All", ...WARDROBE_CATEGORIES].map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setFilterCat(cat)}
                  aria-pressed={filterCat === cat}
                  className={cn(
                    "rounded-full border px-3.5 py-1.5 text-[0.8rem] transition-colors cursor-pointer",
                    filterCat === cat
                      ? "border-ink bg-ink text-cream"
                      : "border-taupe text-ink hover:border-ink"
                  )}
                >
                  {cat}
                </button>
              ))}
            </div>
            <span className="font-mono text-[0.72rem] text-slate">
              {visibleItems.length} item{visibleItems.length === 1 ? "" : "s"}
            </span>
          </div>
        ) : null}

        {/* Wardrobe grid or empty state */}
        {!hydrated ? (
          <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-px bg-taupe border border-taupe">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="bg-cream">
                <div className="aspect-[4/5] vybe-skel" />
                <div className="p-3.5 space-y-2">
                  <div className="h-3 w-1/2 vybe-skel" />
                  <div className="h-3.5 w-3/4 vybe-skel" />
                </div>
              </div>
            ))}
          </div>
        ) : wardrobe.length === 0 ? (
          <div className="mt-10 border border-taupe bg-cream px-6 py-14 text-center">
            <h2 className="text-[1.35rem] font-semibold text-ink">
              Your wardrobe ledger is empty
            </h2>
            <p className="mt-2 text-[0.9rem] text-slate max-w-[44ch] mx-auto">
              Upload a photo above — or describe a single piece you want to
              build outfits around, like dark blue wide-leg jeans.
            </p>
            <div className="mt-5 flex flex-wrap justify-center gap-3">
              <Button onClick={() => fileInputRef.current?.click()}>
                upload photos
              </Button>
              <Link href="/describe">
                <Button variant="outline">describe an item</Button>
              </Link>
            </div>
          </div>
        ) : (
          <div className="mt-5 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-px bg-taupe border border-taupe">
            {visibleItems.map((item) => {
              const colorMeta = getColorMeta(item.color);
              return (
                <article key={item.id} className="bg-cream flex flex-col">
                  <div className="relative aspect-[4/5] bg-sand overflow-hidden">
                    <WardrobeThumb item={item} />
                    <span className="absolute top-2.5 left-2.5 bg-cream/90 px-2 py-0.5 font-mono text-[0.62rem] uppercase text-ink">
                      {item.category}
                    </span>
                    <span className="absolute top-2.5 right-2.5 bg-ink/85 px-2 py-0.5 font-mono text-[0.6rem] uppercase text-cream">
                      {item.source === "upload" ? "photo" : "described"}
                    </span>
                  </div>

                  <div className="p-3.5 flex flex-1 flex-col">
                    <h3 className="text-[0.98rem] font-medium text-ink leading-snug">
                      {item.itemType}
                    </h3>
                    <div className="mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-[0.75rem] text-slate">
                      <span className="inline-flex items-center gap-1">
                        <span
                          aria-hidden="true"
                          className="h-2.5 w-2.5 rounded-full border border-ink/25"
                          style={{ backgroundColor: colorMeta.hex }}
                        />
                        {colorMeta.label}
                      </span>
                      <span>· {item.fit}</span>
                      <span>· {item.pattern}</span>
                    </div>
                    <p className="mt-1 font-mono text-[0.66rem] text-slate/90">
                      Style: {item.style}
                    </p>

                    <div className="mt-auto pt-3 flex flex-wrap items-center gap-3 border-t border-taupe/40 text-[0.76rem]">
                      <button
                        type="button"
                        onClick={() => setEditing(item)}
                        className="inline-flex items-center gap-1 text-ink underline underline-offset-2 hover:text-slate cursor-pointer"
                      >
                        <Pencil className="h-3 w-3" />
                        edit
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setReplaceTargetId(item.id);
                          replaceInputRef.current?.click();
                        }}
                        className="inline-flex items-center gap-1 text-slate underline underline-offset-2 hover:text-ink cursor-pointer"
                      >
                        <RefreshCw className="h-3 w-3" />
                        {item.hasImage ? "replace" : "add photo"}
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(item)}
                        className="ml-auto inline-flex items-center gap-1 text-slate hover:text-error cursor-pointer"
                        aria-label={`Delete ${item.itemType}`}
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>

      {/* Edit Attributes Dialog */}
      <Dialog
        open={Boolean(editing)}
        onClose={() => setEditing(null)}
        title="Edit wardrobe item"
        description="Refine these tags so outfit recommendations match accurately."
      >
        {editing ? (
          <form onSubmit={handleSaveEdit} className="space-y-3.5">
            <div>
              <label
                htmlFor="edit-item-type"
                className="block text-[0.78rem] text-slate mb-1"
              >
                Item type / name
              </label>
              <input
                id="edit-item-type"
                type="text"
                value={editing.itemType}
                onChange={(e) =>
                  setEditing({ ...editing, itemType: e.target.value })
                }
                className="w-full border border-taupe bg-transparent px-3 py-2 text-[0.9rem] text-ink focus:border-ink focus:outline-none"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label
                  htmlFor="edit-cat"
                  className="block text-[0.78rem] text-slate mb-1"
                >
                  Category
                </label>
                <select
                  id="edit-cat"
                  value={editing.category}
                  onChange={(e) =>
                    setEditing({
                      ...editing,
                      category: e.target.value as WardrobeCategory,
                    })
                  }
                  className="w-full border border-taupe bg-cream px-2.5 py-2 text-[0.88rem] text-ink focus:border-ink focus:outline-none"
                >
                  {WARDROBE_CATEGORIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label
                  htmlFor="edit-color"
                  className="block text-[0.78rem] text-slate mb-1"
                >
                  Colour
                </label>
                <select
                  id="edit-color"
                  value={editing.color}
                  onChange={(e) =>
                    setEditing({ ...editing, color: e.target.value })
                  }
                  className="w-full border border-taupe bg-cream px-2.5 py-2 text-[0.88rem] text-ink focus:border-ink focus:outline-none"
                >
                  {COLOR_OPTIONS.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-3">
              <div>
                <label
                  htmlFor="edit-pattern"
                  className="block text-[0.78rem] text-slate mb-1"
                >
                  Pattern
                </label>
                <select
                  id="edit-pattern"
                  value={editing.pattern}
                  onChange={(e) =>
                    setEditing({
                      ...editing,
                      pattern: e.target.value as PatternOption,
                    })
                  }
                  className="w-full border border-taupe bg-cream px-2 py-2 text-[0.85rem] text-ink focus:border-ink focus:outline-none"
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
                  htmlFor="edit-fit"
                  className="block text-[0.78rem] text-slate mb-1"
                >
                  Fit
                </label>
                <select
                  id="edit-fit"
                  value={editing.fit}
                  onChange={(e) =>
                    setEditing({
                      ...editing,
                      fit: e.target.value as FitOption,
                    })
                  }
                  className="w-full border border-taupe bg-cream px-2 py-2 text-[0.85rem] text-ink focus:border-ink focus:outline-none"
                >
                  {FIT_OPTIONS.map((f) => (
                    <option key={f} value={f}>
                      {f}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label
                  htmlFor="edit-style"
                  className="block text-[0.78rem] text-slate mb-1"
                >
                  Style
                </label>
                <select
                  id="edit-style"
                  value={editing.style}
                  onChange={(e) =>
                    setEditing({
                      ...editing,
                      style: e.target.value as Aesthetic,
                    })
                  }
                  className="w-full border border-taupe bg-cream px-2 py-2 text-[0.85rem] text-ink focus:border-ink focus:outline-none"
                >
                  {AESTHETICS.map((a) => (
                    <option key={a} value={a}>
                      {a}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="pt-2 flex gap-3">
              <Button type="submit" className="flex-1">
                save changes
              </Button>
              <Button
                type="button"
                variant="outline"
                onClick={() => setEditing(null)}
              >
                cancel
              </Button>
            </div>
          </form>
        ) : null}
      </Dialog>
    </PageShell>
  );
}
