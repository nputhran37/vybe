"use client";

import { useEffect } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { useVybeStore } from "@/store/useStore";

export function ToastHost() {
  const toast = useVybeStore((s) => s.toast);
  const dismissToast = useVybeStore((s) => s.dismissToast);
  const restoreRemoved = useVybeStore((s) => s.restoreRemoved);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => {
      dismissToast();
    }, 4200);
    return () => window.clearTimeout(timer);
  }, [toast, dismissToast]);

  const handleUndo = () => {
    if (toast?.onUndo === "restore-removed") {
      restoreRemoved();
    }
  };

  return (
    <div
      aria-live="polite"
      aria-atomic="true"
      className="pointer-events-none fixed bottom-16 left-1/2 z-[80] -translate-x-1/2 px-4"
    >
      <AnimatePresence mode="wait">
        {toast ? (
          <motion.div
            key={toast.id}
            initial={{ opacity: 0, y: 12, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.97 }}
            transition={{ duration: 0.2 }}
            className="pointer-events-auto flex items-center gap-3.5 rounded-sm bg-ink px-4 py-2.5 text-[0.84rem] text-cream shadow-lg whitespace-nowrap"
          >
            <span>{toast.message}</span>
            {toast.undoLabel ? (
              <button
                type="button"
                onClick={handleUndo}
                className="text-sand underline underline-offset-2 hover:text-cream cursor-pointer font-medium"
              >
                {toast.undoLabel}
              </button>
            ) : null}
          </motion.div>
        ) : null}
      </AnimatePresence>
    </div>
  );
}
