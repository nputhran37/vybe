"use client";

import React from "react";
import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight, Camera, PenLine } from "lucide-react";
import { useHasHydrated } from "@/store/useStore";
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

  return (
    <PageShell screen="home">
      {/* Full-Bleed Editorial Hero */}
      <section className="relative w-full overflow-hidden border-b border-taupe bg-ink min-h-[620px] sm:min-h-[680px] lg:min-h-[760px] flex flex-col justify-between">
        <Image
          src="/images/hero-vybe.jpg"
          alt="VYBE editorial campaign — tailored oxblood and espresso suiting"
          fill
          priority
          sizes="100vw"
          className="object-cover object-[50%_26%] sm:object-[50%_24%]"
        />

        {/* Light top & bottom scrims so the models shine unobstructed in the center */}
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-b from-ink/80 via-ink/10 to-ink/75"
        />

        {/* Top editorial statement */}
        <div className="relative z-10 mx-auto w-full max-w-[1180px] px-[clamp(16px,4vw,40px)] pt-10 sm:pt-14 text-center">
          <motion.h1
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, ease: "easeOut" }}
            className="text-[clamp(1.7rem,4.4vw,3.5rem)] leading-[1.04] font-semibold tracking-[0.02em] text-cream uppercase drop-shadow-sm"
          >
            Don&apos;t follow the vibe.{" "}
            <i className="font-normal italic normal-case tracking-[-0.01em] text-sand">
              Set it.
            </i>
          </motion.h1>
        </div>

        {/* Bottom minimal CTAs */}
        <div className="relative z-10 mx-auto w-full max-w-[1180px] px-[clamp(16px,4vw,40px)] pb-28 sm:pb-36 lg:pb-44">
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, delay: 0.1, ease: "easeOut" }}
            className="mx-auto grid max-w-[520px] grid-cols-1 sm:grid-cols-2 gap-3"
          >
            <Link
              href="/wardrobe"
              className="group flex items-center justify-between gap-3 bg-cream px-5 py-3.5 text-ink transition-colors hover:bg-sand"
            >
              <span className="flex items-center gap-2.5 text-[0.9rem] font-semibold">
                <Camera className="h-[17px] w-[17px] shrink-0" strokeWidth={1.7} />
                Upload My Wardrobe
              </span>
              <ArrowRight className="h-4 w-4 shrink-0 transition-transform group-hover:translate-x-1" />
            </Link>

            <Link
              href="/describe"
              className="group flex items-center justify-between gap-3 border border-cream/65 bg-ink/45 px-5 py-3.5 text-cream backdrop-blur-sm transition-colors hover:bg-cream hover:text-ink"
            >
              <span className="flex items-center gap-2.5 text-[0.9rem] font-medium">
                <PenLine className="h-[17px] w-[17px] shrink-0" strokeWidth={1.7} />
                Describe an Item
              </span>
              <ArrowRight className="h-4 w-4 shrink-0 transition-transform group-hover:translate-x-1" />
            </Link>
          </motion.div>
        </div>
      </section>

      {/* Cream paper editorial sections below */}
      <div className="mx-auto max-w-[1180px] px-[clamp(16px,4vw,40px)] pb-16">
        {/* How VYBE works */}
        <section className="py-10 border-b border-taupe">
          <p className="font-mono text-[0.68rem] uppercase tracking-[0.14em] text-slate mb-4">
            How it works
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 border-t border-taupe">
            {JOURNEY_STEPS.map((step, idx) => (
              <div
                key={step.num}
                className={`py-5 pr-5 border-b lg:border-b-0 border-taupe ${idx < JOURNEY_STEPS.length - 1 ? "lg:border-r lg:pr-5" : ""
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

        {/* Editorial Monochrome Campaign Spread (unobstructed) */}
        <section className="py-10 border-b border-taupe">
          <div className="relative w-full overflow-hidden border border-taupe bg-ink aspect-[16/9]">
            <Image
              src="/images/checkout-bg.jpg"
              alt="VYBE monochrome editorial campaign portrait"
              fill
              sizes="(max-width: 1180px) 100vw, 1100px"
              className="object-cover object-center"
            />
          </div>
          <div className="mt-3 flex flex-wrap items-center justify-between gap-2 font-mono text-[0.68rem] uppercase tracking-[0.1em] text-slate">
            <span>The VYBE Collective · Monochrome Study</span>
            <span>Wear your frequency</span>
          </div>
        </section>

        {/* Curated Catalogue Preview */}
        <section className="py-10 border-b border-taupe">
          <div className="flex flex-wrap items-end justify-between gap-3 mb-5">
            <div>
              <p className="font-mono text-[0.68rem] uppercase tracking-[0.14em] text-slate mb-1">
                From the VYBE catalogue
              </p>
              <h2 className="text-[1.45rem] font-semibold text-ink">
                Quiet essentials built to fill real gaps
              </h2>
            </div>
            <Link
              href="/shop"
              className="text-[0.84rem] text-ink underline underline-offset-4 hover:text-slate"
            >
              view all 14 pieces →
            </Link>
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-px bg-taupe border border-taupe">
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
                <span className="absolute bottom-2.5 left-2.5 bg-cream/90 px-2.5 py-0.5 font-mono text-[0.62rem] uppercase tracking-[0.08em] text-ink">
                  {img.label}
                </span>
              </Link>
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
