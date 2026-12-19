"use client";

import React, { useCallback, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";

interface Ripple {
  id: number;
  x: number;
  y: number;
  size: number;
  strong: boolean;
}

/**
 * Interactive pointer & click ripple layer tuned to VYBE's warm cream/sand palette.
 * Sits cleanly above the hero photo and below foreground CTAs so clicks pass through.
 */
export function HeroRipples({
  children,
  className = "",
}: {
  children: React.ReactNode;
  className?: string;
}) {
  const containerRef = useRef<HTMLElement | null>(null);
  const seqRef = useRef(0);
  const lastMoveRef = useRef(0);
  const [ripples, setRipples] = useState<Ripple[]>([]);

  const spawnRipple = useCallback(
    (clientX: number, clientY: number, strong: boolean) => {
      const rect = containerRef.current?.getBoundingClientRect();
      if (!rect) return;
      const x = clientX - rect.left;
      const y = clientY - rect.top;
      const id = ++seqRef.current;
      const size = strong ? 340 : 210;

      setRipples((prev) => [
        ...prev.slice(strong ? -10 : -8),
        { id, x, y, size, strong },
      ]);

      window.setTimeout(
        () => {
          setRipples((prev) => prev.filter((r) => r.id !== id));
        },
        strong ? 1400 : 1050
      );
    },
    []
  );

  const handlePointerMove = useCallback(
    (e: React.PointerEvent<HTMLElement>) => {
      if (e.pointerType !== "mouse") return;
      const now = performance.now();
      if (now - lastMoveRef.current < 130) return;
      lastMoveRef.current = now;
      spawnRipple(e.clientX, e.clientY, false);
    },
    [spawnRipple]
  );

  const handlePointerDown = useCallback(
    (e: React.PointerEvent<HTMLElement>) => {
      spawnRipple(e.clientX, e.clientY, true);
    },
    [spawnRipple]
  );

  return (
    <section
      ref={containerRef}
      onPointerMove={handlePointerMove}
      onPointerDown={handlePointerDown}
      className={className}
    >
      {children}

      {/* Non-blocking ripple canvas */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-[5] overflow-hidden"
      >
        <AnimatePresence>
          {ripples.map((r) => (
            <React.Fragment key={r.id}>
              {/* Outer hairline ring */}
              <motion.span
                initial={{
                  scale: 0.12,
                  opacity: r.strong ? 0.65 : 0.34,
                }}
                animate={{
                  scale: r.strong ? 1.5 : 1.15,
                  opacity: 0,
                }}
                exit={{ opacity: 0 }}
                transition={{
                  duration: r.strong ? 1.35 : 1.0,
                  ease: [0.16, 1, 0.3, 1],
                }}
                className="absolute rounded-full border"
                style={{
                  left: r.x - r.size / 2,
                  top: r.y - r.size / 2,
                  width: r.size,
                  height: r.size,
                  borderColor: r.strong
                    ? "rgba(245, 241, 237, 0.55)"
                    : "rgba(218, 210, 188, 0.35)",
                  background: r.strong
                    ? "radial-gradient(circle, rgba(245, 241, 237, 0.16) 0%, rgba(218, 210, 188, 0.06) 45%, transparent 72%)"
                    : "radial-gradient(circle, rgba(245, 241, 237, 0.08) 0%, transparent 65%)",
                }}
              />

              {/* Secondary inner echo ring on tap/click */}
              {r.strong ? (
                <motion.span
                  initial={{ scale: 0.08, opacity: 0.5 }}
                  animate={{ scale: 1.05, opacity: 0 }}
                  exit={{ opacity: 0 }}
                  transition={{
                    duration: 1.15,
                    delay: 0.12,
                    ease: [0.16, 1, 0.3, 1],
                  }}
                  className="absolute rounded-full border"
                  style={{
                    left: r.x - r.size / 2,
                    top: r.y - r.size / 2,
                    width: r.size,
                    height: r.size,
                    borderColor: "rgba(218, 210, 188, 0.45)",
                  }}
                />
              ) : null}
            </React.Fragment>
          ))}
        </AnimatePresence>
      </div>
    </section>
  );
}
