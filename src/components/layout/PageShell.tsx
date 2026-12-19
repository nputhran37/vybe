"use client";

import React from "react";
import { motion } from "framer-motion";
import { Header } from "./Header";
import { Footer } from "./Footer";
import { ToastHost } from "./ToastHost";

export type ScreenName =
  | "home"
  | "wardrobe"
  | "describe"
  | "style"
  | "outfits"
  | "saved"
  | "shop"
  | "bag"
  | "coupons"
  | "checkout"
  | "success";

interface PageShellProps {
  screen: ScreenName;
  children: React.ReactNode;
  search?: string;
  onSearchChange?: (value: string) => void;
  showWishOnly?: boolean;
  onToggleWishOnly?: () => void;
}

export function PageShell({
  screen,
  children,
  search,
  onSearchChange,
  showWishOnly,
  onToggleWishOnly,
}: PageShellProps) {
  return (
    <div className="flex min-h-dvh flex-col">
      <Header
        search={search}
        onSearchChange={onSearchChange}
        showWishOnly={showWishOnly}
        onToggleWishOnly={onToggleWishOnly}
      />
      <main
        data-screen={screen}
        className="flex-1 transition-colors duration-200"
      >
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.24, ease: "easeOut" }}
        >
          {children}
        </motion.div>
      </main>
      <Footer />
      <ToastHost />
    </div>
  );
}
