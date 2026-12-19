"use client";

import React from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Camera, PenLine, BookmarkCheck, ShoppingBag } from "lucide-react";
import { useHasHydrated, useVybeStore } from "@/store/useStore";
import { useStylistStore } from "@/store/useStylistStore";
import { PageShell } from "@/components/layout/PageShell";

const LOOKBOOK_PREVIEWS = [
  { src: "/images/p3-wool-blazer.jpg", label: "Tailoring" },
  { src: "/images/p1-oxford-shirt.jpg", label: "Essentials" },
  { src: "/images/p4-slip-dress.jpg", label: "Evening" },
  { src: "/images/p14-weekend-capsule.jpg", label: "Capsules" },
];

const JOURNEY_STEPS = [
  {
    num: "01",
    title: "Upload or describe",
    body: "Bring pieces you already own — via photos or quick manual notes.",
  },
  {
    num: "02",
    title: "Set the brief",
    body: "Choose your occasion, aesthetic, preferred tones, weather and fit.",
  },
  {
    num: "03",
    title: "Get curated outfits",
    body: "See 3–5 combinations built around your closet first.",
  },
  {
    num: "04",
    title: "Shop only what’s missing",
    body: "Fill gaps directly from the VYBE catalogue and check out seamlessly.",
  },
];

export function HomeClient() {
  const hydrated = useHasHydrated();
  const wardrobe = useStylistStore((s) => s.wardrobe);
  const savedOutfits = useStylistStore((s) => s.savedOutfits);
  const bag = useVybeStore((s) => s.bag);

  const bagCount = hydrated
    ? bag.reduce((sum, item) => sum + item.quantity, 0)
    : 0;

  return (
    <PageShell screen="home">
      <div className="mx-auto max-w-[1180px] px-[clamp(16px,4vw,40px)] pb-16">
        {/* Hero */}
        <section className="pt-12 sm:pt-16 pb-10 border-b border-taupe">
          <div className="grid grid-cols-1 lg:grid-cols-[1.25fr_1fr] gap-10 lg:gap-12 items-center">
            <div>
              <p className="font-mono text-[0.7rem] tracking-[0.16em] uppercase text-slate mb-4">
                Personal Wardrobe Stylist · Local &amp; Private
              </p>
              <h1 className="text-[clamp(2.5rem,6vw,4.35rem)] leading-[0.98] font-semibold tracking-[-0.025em] text-ink">
                Style what you own.
                <br />
                <i className="font-normal italic text-slate">
                  Discover what you need.
                </i>
              </h1>
              <p className="mt-5 max-w-[46ch] text-[1.06rem] leading-[1.58] text-slate">
                VYBE looks at the clothes already hanging in your closet, pairs
                them around your occasion and aesthetic, and recommends new
                pieces <strong className="font-medium text-ink">only</strong>{" "}
                where a look genuinely has a gap.
              </p>

              {/* Two primary paths */}
              <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 gap-3.5 max-w-[560px]">
                <Link
                  href="/wardrobe"
                  className="group flex flex-col justify-between border border-ink bg-ink p-5 text-cream transition-colors hover:bg-black"
                >
                  <div className="flex items-center justify-between">
                    <Camera className="h-5 w-5" strokeWidth={1.6} />
                    <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                  </div>
                  <div className="mt-5">
                    <div className="text-[1.05rem] font-semibold">
                      Upload My Wardrobe
                    </div>
                    <p className="mt-1 text-[0.8rem] text-sand/85 leading-snug">
                      Add one or more photos — stored privately in your browser.
                    </p>
                  </div>
                </Link>

                <Link
                  href="/describe"
                  className="group flex flex-col justify-between border border-ink bg-cream p-5 text-ink transition-colors hover:bg-sand/60"
                >
                  <div className="flex items-center justify-between">
                    <PenLine className="h-5 w-5" strokeWidth={1.6} />
                    <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                  </div>
                  <div className="mt-5">
                    <div className="text-[1.05rem] font-semibold">
                      Describe an Item
                    </div>
                    <p className="mt-1 text-[0.8rem] text-slate leading-snug">
                      No photos? Tell VYBE about a piece like &ldquo;dark blue
                      wide-leg jeans&rdquo;.
                    </p>
                  </div>
                </Link>
              </div>

              {/* Quick utility strip */}
              <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-2 text-[0.82rem] text-slate">
                <Link
                  href="/wardrobe"
                  className="underline underline-offset-4 hover:text-ink"
                >
                  My Wardrobe{hydrated && wardrobe.length > 0 ? ` (${wardrobe.length})` : ""}
                </Link>
                <Link
                  href="/saved"
                  className="inline-flex items-center gap-1 underline underline-offset-4 hover:text-ink"
                >
                  <BookmarkCheck className="h-3.5 w-3.5" />
                  Saved Outfits{hydrated && savedOutfits.length > 0 ? ` (${savedOutfits.length})` : ""}
                </Link>
                <Link
                  href="/shop"
                  className="underline underline-offset-4 hover:text-ink"
                >
                  Browse Catalogue
                </Link>
                <Link
                  href="/bag"
                  className="inline-flex items-center gap-1 underline underline-offset-4 hover:text-ink"
                >
                  <ShoppingBag className="h-3.5 w-3.5" />
                  Bag ({bagCount})
                </Link>
              </div>
            </div>

            {/* Editorial Collage Preview */}
            <div className="grid grid-cols-2 gap-px bg-taupe border border-taupe">
              {LOOKBOOK_PREVIEWS.map((img) => (
                <Link
                  key={img.src}
                  href="/shop"
                  className="group relative aspect-[4/5] overflow-hidden bg-sand"
                >
                  <Image
                    src={img.src}
                    alt={`VYBE ${img.label}`}
                    fill
                    sizes="(max-width: 1024px) 50vw, 24vw"
                    className="object-cover transition-transform duration-500 ease-out group-hover:scale-[1.04]"
                  />
                  <span className="absolute bottom-2 left-2 bg-cream/90 px-2 py-0.5 font-mono text-[0.62rem] uppercase tracking-[0.08em] text-ink">
                    {img.label}
                  </span>
                </Link>
              ))}
            </div>
          </div>
        </section>

        {/* How VYBE works */}
        <section className="py-10 border-b border-taupe">
          <p className="font-mono text-[0.68rem] uppercase tracking-[0.14em] text-slate mb-4">
            How it works
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 border-t border-taupe">
            {JOURNEY_STEPS.map((step, idx) => (
              <div
                key={step.num}
                className={`py-5 pr-5 border-b lg:border-b-0 border-taupe ${
                  idx < JOURNEY_STEPS.length - 1 ? "lg:border-r lg:pr-5" : ""
                } ${idx > 0 ? "lg:pl-5" : ""}`}
              >
                <span className="font-mono text-[0.72rem] text-slate">
                  {step.num}
                </span>
                <h2 className="mt-1.5 text-[1.04rem] font-semibold text-ink">
                  {step.title}
                </h2>
                <p className="mt-1 text-[0.84rem] leading-[1.48] text-slate">
                  {step.body}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* Philosophy Banner */}
        <section className="pt-10 flex flex-col sm:flex-row sm:items-end justify-between gap-6">
          <div>
            <p className="text-[1.4rem] sm:text-[1.7rem] font-semibold leading-tight text-ink">
              VYBE — Your wardrobe. Your style. Your VYBE.
            </p>
            <p className="mt-1.5 text-[0.9rem] text-slate max-w-[54ch]">
              Runs 100% locally in your browser using rule-based colour &amp;
              occasion matching, IndexedDB photo storage, and mocked checkout.
              Zero accounts, zero backends, zero tracking.
            </p>
          </div>
          <Link
            href={hydrated && wardrobe.length > 0 ? "/style" : "/wardrobe"}
            className="inline-flex items-center gap-2 whitespace-nowrap border border-ink px-5 py-3 text-[0.88rem] font-medium text-ink transition-colors hover:bg-ink hover:text-cream"
          >
            {hydrated && wardrobe.length > 0
              ? "style my wardrobe"
              : "get started"}
            <ArrowRight className="h-4 w-4" />
          </Link>
        </section>
      </div>
    </PageShell>
  );
}
