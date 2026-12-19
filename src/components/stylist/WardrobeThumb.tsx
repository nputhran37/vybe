"use client";

import React, { useEffect, useState } from "react";
import { Shirt } from "lucide-react";
import type { WardrobeItem } from "@/types/stylist";
import { getWardrobeImage } from "@/lib/imageDb";
import { getColorMeta } from "@/lib/stylistEngine";
import { cn } from "@/lib/utils";

interface WardrobeThumbProps {
  item: WardrobeItem;
  className?: string;
}

export function WardrobeThumb({ item, className }: WardrobeThumbProps) {
  const [src, setSrc] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    if (!item.hasImage) return;
    void getWardrobeImage(item.id).then((data) => {
      if (active && data) setSrc(data);
    });
    return () => {
      active = false;
    };
  }, [item.hasImage, item.id]);

  const colorMeta = getColorMeta(item.color);

  if (src) {
    return (
      <img
        src={src}
        alt={`${item.colorLabel} ${item.itemType}`}
        className={cn("h-full w-full object-cover", className)}
      />
    );
  }

  return (
    <div
      className={cn(
        "relative flex h-full w-full flex-col items-center justify-center p-3 text-center select-none",
        className
      )}
      style={{
        backgroundColor: colorMeta.hex,
        color:
          colorMeta.id === "white" ||
          colorMeta.id === "beige" ||
          colorMeta.id === "pastel-blue" ||
          colorMeta.id === "blush"
            ? "#252323"
            : "#f5f1ed",
      }}
    >
      <Shirt className="h-7 w-7 opacity-60 mb-1.5" strokeWidth={1.3} />
      <span className="font-mono text-[0.6rem] uppercase tracking-[0.1em] opacity-80">
        {item.category}
      </span>
      <span className="mt-1 text-[0.76rem] font-medium leading-tight line-clamp-2">
        {item.itemType}
      </span>
    </div>
  );
}
