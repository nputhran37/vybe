"use client";

import React, { useState } from "react";
import Image from "next/image";
import { motion, AnimatePresence } from "framer-motion";
import { Heart, Minus, Plus } from "lucide-react";
import type { Product } from "@/types/store";
import { formatINR, getDiscountPercent } from "@/lib/format";
import { useVybeStore } from "@/store/useStore";
import { cn } from "@/lib/utils";

interface ProductCardProps {
  product: Product;
  hydrated: boolean;
}

export function ProductCard({ product, hydrated }: ProductCardProps) {
  const [openVariant, setOpenVariant] = useState(false);

  const wishlist = useVybeStore((s) => s.wishlist);
  const bag = useVybeStore((s) => s.bag);
  const toggleWishlist = useVybeStore((s) => s.toggleWishlist);
  const addToBag = useVybeStore((s) => s.addToBag);
  const updateQuantity = useVybeStore((s) => s.updateQuantity);

  const inWish = hydrated && wishlist.includes(product.id);
  const inBagItem = hydrated
    ? bag.find((item) => item.productId === product.id)
    : undefined;
  const discount = getDiscountPercent(product.mrp, product.price);

  const handleSelectVariant = (variantId: string) => {
    addToBag(product, variantId);
    setOpenVariant(false);
  };

  return (
    <article className="group flex flex-col bg-cream relative">
      <div className="relative aspect-[4/5] w-full overflow-hidden bg-sand">
        <Image
          src={product.image}
          alt={`${product.brand} ${product.name}`}
          fill
          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
          className="object-cover object-center transition-transform duration-500 ease-out group-hover:scale-[1.04]"
        />

        {discount > 0 ? (
          <span className="absolute top-2.5 left-2.5 bg-ink px-2 py-1 font-mono text-[0.68rem] leading-none text-cream">
            {discount}% off
          </span>
        ) : null}

        <span className="absolute bottom-2.5 left-2.5 bg-cream/85 backdrop-blur-[2px] px-2 py-0.5 text-[0.66rem] text-ink/80">
          {product.category}
        </span>

        <button
          type="button"
          onClick={() => toggleWishlist(product.id)}
          aria-label={
            inWish
              ? `Remove ${product.name} from wishlist`
              : `Save ${product.name} to wishlist`
          }
          aria-pressed={inWish}
          className="absolute top-2.5 right-2.5 flex h-8 w-8 items-center justify-center rounded-full border border-taupe bg-cream/95 text-ink transition-colors hover:border-ink cursor-pointer"
        >
          <Heart
            className={cn("h-4 w-4", inWish ? "fill-ink" : "")}
            strokeWidth={1.9}
          />
        </button>
      </div>

      <div className="flex flex-1 flex-col gap-0.5 p-3.5 pb-4">
        <div className="text-[0.73rem] italic text-slate">{product.brand}</div>
        <h3 className="text-[1rem] font-medium leading-[1.28] text-ink mb-1">
          {product.name}
        </h3>

        {product.includes ? (
          <p className="text-[0.73rem] leading-[1.42] text-slate mb-1.5">
            {product.includes}
          </p>
        ) : product.pairs ? (
          <p className="text-[0.73rem] text-slate mb-1.5">
            pairs with {product.pairs} pieces you may already own
          </p>
        ) : null}

        <div className="mt-auto flex items-baseline gap-2 pt-1">
          <span className="text-[1.05rem] font-semibold text-ink">
            {formatINR(product.price)}
          </span>
          {product.mrp > product.price ? (
            <span className="text-[0.85rem] text-taupe line-through">
              {formatINR(product.mrp)}
            </span>
          ) : null}
        </div>

        <div className="mt-2.5">
          <AnimatePresence mode="wait" initial={false}>
            {inBagItem && !openVariant ? (
              <motion.div
                key="qty"
                initial={{ opacity: 0, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                transition={{ duration: 0.14 }}
                className="flex items-center justify-between border border-ink px-2 py-1.5 min-h-[38px]"
              >
                <button
                  type="button"
                  onClick={() => updateQuantity(inBagItem.key, -1)}
                  aria-label={`Decrease quantity of ${product.name}`}
                  className="flex h-6 w-6 items-center justify-center text-ink hover:bg-sand/60 cursor-pointer"
                >
                  <Minus className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => setOpenVariant(true)}
                  title="Tap to add another variant"
                  className="text-[0.78rem] text-ink hover:underline cursor-pointer px-1"
                >
                  {inBagItem.variantLabel} · qty {inBagItem.quantity}
                </button>
                <button
                  type="button"
                  onClick={() => updateQuantity(inBagItem.key, 1)}
                  aria-label={`Increase quantity of ${product.name}`}
                  className="flex h-6 w-6 items-center justify-center text-ink hover:bg-sand/60 cursor-pointer"
                >
                  <Plus className="h-3.5 w-3.5" />
                </button>
              </motion.div>
            ) : openVariant ? (
              <motion.div
                key="variants"
                initial={{ opacity: 0, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                transition={{ duration: 0.14 }}
              >
                <div className="flex flex-wrap gap-1.5">
                  {product.variants.map((variant) => (
                    <button
                      key={variant.id}
                      type="button"
                      onClick={() => handleSelectVariant(variant.id)}
                      className="flex items-center gap-1.5 border border-taupe px-2.5 py-1.5 text-[0.76rem] text-ink transition-colors hover:border-ink hover:bg-ink hover:text-cream cursor-pointer min-h-[32px]"
                    >
                      {variant.colorHex ? (
                        <span
                          aria-hidden="true"
                          className="h-2.5 w-2.5 rounded-full border border-ink/30"
                          style={{ backgroundColor: variant.colorHex }}
                        />
                      ) : null}
                      <span>{variant.label}</span>
                    </button>
                  ))}
                  <button
                    type="button"
                    onClick={() => setOpenVariant(false)}
                    className="px-2 py-1 text-[0.72rem] text-slate underline underline-offset-2 hover:text-ink cursor-pointer"
                  >
                    cancel
                  </button>
                </div>
              </motion.div>
            ) : (
              <motion.button
                key="add"
                type="button"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.12 }}
                onClick={() => setOpenVariant(true)}
                className="w-full bg-ink px-4 py-2.5 text-[0.85rem] text-cream transition-colors hover:bg-black cursor-pointer min-h-[38px]"
              >
                add to bag
              </motion.button>
            )}
          </AnimatePresence>
        </div>
      </div>
    </article>
  );
}
