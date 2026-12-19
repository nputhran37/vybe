"use client";

import { AnimatePresence, motion } from "framer-motion";

interface SilkTransitionProps {
  active: boolean;
  label?: string;
}

/**
 * Full-viewport luxury silk-drape transition overlay triggered
 * when moving from Bag into the dark-ink Checkout experience.
 */
export function SilkTransition({
  active,
  label = "Entering checkout",
}: SilkTransitionProps) {
  return (
    <AnimatePresence>
      {active ? (
        <motion.div
          aria-hidden="true"
          className="fixed inset-0 z-[120] overflow-hidden pointer-events-none"
          initial={{ opacity: 1 }}
          exit={{ opacity: 0, transition: { duration: 0.25 } }}
        >
          {/* Main flowing ink silk panel with soft curved leading hem */}
          <motion.div
            initial={{ y: "102%", scaleY: 1.06 }}
            animate={{ y: "0%", scaleY: 1 }}
            transition={{
              duration: 0.62,
              ease: [0.22, 1, 0.36, 1],
            }}
            className="absolute inset-0 bg-ink origin-bottom"
            style={{
              backgroundImage: `
                radial-gradient(ellipse 90% 55% at 30% 25%, rgba(245, 241, 237, 0.14) 0%, transparent 55%),
                radial-gradient(ellipse 75% 65% at 78% 72%, rgba(218, 210, 188, 0.16) 0%, transparent 60%),
                linear-gradient(125deg, #1b1919 0%, #252323 36%, #34302f 52%, #211f1f 70%, #171515 100%)
              `,
            }}
          >
            {/* Moving satin light fold */}
            <motion.div
              initial={{ x: "-45%", opacity: 0 }}
              animate={{ x: "35%", opacity: [0, 0.85, 0.35] }}
              transition={{ duration: 0.72, ease: [0.22, 1, 0.36, 1] }}
              className="absolute inset-y-0 w-[65%] skew-x-[-18deg]"
              style={{
                background:
                  "linear-gradient(90deg, transparent 0%, rgba(245, 241, 237, 0.08) 42%, rgba(218, 210, 188, 0.18) 50%, rgba(245, 241, 237, 0.06) 58%, transparent 100%)",
              }}
            />

            {/* Soft curved leading silk crest */}
            <svg
              viewBox="0 0 1440 80"
              preserveAspectRatio="none"
              className="absolute -top-[58px] inset-x-0 h-[60px] w-full fill-ink"
            >
              <path d="M0,80 C320,10 560,72 900,26 C1160,-4 1320,38 1440,22 L1440,80 Z" />
            </svg>
          </motion.div>

          {/* Second sheer champagne veil trailing smoothly behind */}
          <motion.div
            initial={{ y: "110%", opacity: 0.55 }}
            animate={{ y: "-12%", opacity: 0 }}
            transition={{
              duration: 0.75,
              delay: 0.05,
              ease: [0.22, 1, 0.36, 1],
            }}
            className="absolute inset-x-0 h-[42vh]"
            style={{
              background:
                "linear-gradient(180deg, transparent 0%, rgba(218, 210, 188, 0.24) 48%, transparent 100%)",
            }}
          />

          {/* Centered brand signature */}
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35, delay: 0.22, ease: "easeOut" }}
            className="absolute inset-0 flex flex-col items-center justify-center text-cream"
          >
            <span className="text-[2.1rem] font-bold tracking-[-0.02em]">
              VY<i className="font-medium italic text-sand">BE</i>
            </span>
            <span className="mt-1 font-mono text-[0.66rem] uppercase tracking-[0.2em] text-sand/85">
              {label}
            </span>
          </motion.div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}
