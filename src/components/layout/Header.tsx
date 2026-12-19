"use client";

import React from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Heart, Search, ShoppingBag, X } from "lucide-react";
import { useHasHydrated, useVybeStore } from "@/store/useStore";
import { useStylistStore } from "@/store/useStylistStore";
import { AccountMenu } from "@/components/layout/AccountMenu";
import { cn } from "@/lib/utils";

const MAIN_NAV = [
  { href: "/", label: "Home" },
  { href: "/wardrobe", label: "My Wardrobe" },
  { href: "/saved", label: "Saved Outfits" },
  { href: "/shop", label: "Shop" },
] as const;

const SHOP_STEPS = [
  { href: "/shop", label: "1 · shop" },
  { href: "/bag", label: "2 · bag" },
  { href: "/coupons", label: "3 · coupons" },
  { href: "/checkout", label: "4 · checkout" },
  { href: "/success", label: "5 · done" },
] as const;

interface HeaderProps {
  search?: string;
  onSearchChange?: (value: string) => void;
  showWishOnly?: boolean;
  onToggleWishOnly?: () => void;
}

export function Header({
  search = "",
  onSearchChange,
  showWishOnly = false,
  onToggleWishOnly,
}: HeaderProps) {
  const pathname = usePathname();
  const router = useRouter();
  const hydrated = useHasHydrated();

  const bag = useVybeStore((s) => s.bag);
  const wishlist = useVybeStore((s) => s.wishlist);
  const wardrobe = useStylistStore((s) => s.wardrobe);

  const itemCount = hydrated
    ? bag.reduce((sum, item) => sum + item.quantity, 0)
    : 0;
  const wishCount = hydrated ? wishlist.length : 0;
  const wardrobeCount = hydrated ? wardrobe.length : 0;

  const isShop = pathname === "/shop";
  const inShoppingFlow =
    pathname.startsWith("/shop") ||
    pathname.startsWith("/bag") ||
    pathname.startsWith("/coupons") ||
    pathname.startsWith("/checkout") ||
    pathname.startsWith("/success");

  const handleWishlistClick = () => {
    if (isShop && onToggleWishOnly) {
      onToggleWishOnly();
    } else {
      router.push("/shop?wishlist=1");
    }
  };

  return (
    <header className="sticky top-0 z-40 border-b border-taupe bg-cream/95 backdrop-blur-sm">
      <div className="mx-auto flex max-w-[1180px] flex-wrap items-center gap-x-5 gap-y-2.5 px-[clamp(16px,4vw,40px)] py-3.5">
        <Link
          href="/"
          className="flex flex-col leading-none whitespace-nowrap"
          aria-label="VYBE home"
        >
          <span className="text-[1.5rem] font-bold tracking-[-0.02em] text-ink">
            VY<i className="font-medium italic">BE</i>
          </span>
          <span className="font-mono text-[0.58rem] tracking-[0.12em] uppercase text-slate mt-0.5">
            Wear your frequency
          </span>
        </Link>

        <nav
          aria-label="Primary navigation"
          className="order-3 flex w-full gap-1 overflow-x-auto pb-0.5 sm:order-none sm:w-auto sm:flex-1 sm:ml-4 sm:pb-0"
        >
          {MAIN_NAV.map((item) => {
            const active =
              item.href === "/"
                ? pathname === "/"
                : item.href === "/shop"
                  ? inShoppingFlow
                  : pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "whitespace-nowrap border-b-2 px-3 py-1.5 text-[0.82rem] transition-colors flex items-center gap-1.5",
                  active
                    ? "border-ink font-semibold text-ink"
                    : "border-transparent text-slate hover:text-ink"
                )}
              >
                <span>{item.label}</span>
                {item.href === "/wardrobe" && wardrobeCount > 0 ? (
                  <span className="font-mono text-[0.65rem] text-slate">
                    ({wardrobeCount})
                  </span>
                ) : null}
              </Link>
            );
          })}
        </nav>

        <div className="ml-auto flex items-center gap-3 sm:gap-3.5">
          {isShop && onSearchChange ? (
            <label className="hidden md:flex items-center gap-1.5 border-b border-taupe px-0.5 py-1 focus-within:border-ink transition-colors">
              <Search className="h-3.5 w-3.5 text-slate shrink-0" />
              <input
                type="search"
                value={search}
                onChange={(e) => onSearchChange(e.target.value)}
                placeholder="search pieces"
                aria-label="Search pieces"
                className="w-[125px] bg-transparent text-[0.86rem] text-ink placeholder:text-slate/70 focus:outline-none"
              />
              {search ? (
                <button
                  type="button"
                  onClick={() => onSearchChange("")}
                  aria-label="Clear search"
                  className="text-slate hover:text-ink cursor-pointer"
                >
                  <X className="h-3 w-3" />
                </button>
              ) : null}
            </label>
          ) : null}

          <button
            type="button"
            onClick={handleWishlistClick}
            aria-label={`Wishlist${wishCount > 0 ? `, ${wishCount} saved` : ""}`}
            aria-pressed={isShop ? showWishOnly : undefined}
            title="Wishlist"
            className={cn(
              "relative flex h-9 w-9 items-center justify-center rounded-full transition-colors cursor-pointer",
              showWishOnly && isShop
                ? "bg-ink text-cream"
                : "text-ink hover:bg-sand/70"
            )}
          >
            <Heart
              className={cn(
                "h-[19px] w-[19px]",
                showWishOnly && isShop
                  ? "fill-cream"
                  : wishCount > 0
                    ? "fill-ink/15"
                    : ""
              )}
              strokeWidth={1.6}
            />
            {wishCount > 0 && !(showWishOnly && isShop) ? (
              <span className="absolute -top-0.5 -right-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-slate px-1 font-mono text-[0.58rem] text-cream">
                {wishCount}
              </span>
            ) : null}
          </button>

          <Link
            href="/bag"
            aria-label={`Shopping bag, ${itemCount} item${itemCount === 1 ? "" : "s"}`}
            title="Shopping Bag"
            className="relative flex h-9 w-9 items-center justify-center rounded-full text-ink transition-colors hover:bg-sand/70"
          >
            <ShoppingBag className="h-[19px] w-[19px]" strokeWidth={1.6} />
            <span
              aria-live="polite"
              className="absolute -top-0.5 -right-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-ink px-1 font-mono text-[0.6rem] text-cream"
            >
              {itemCount}
            </span>
          </Link>

          <AccountMenu />
        </div>
      </div>

      {/* Shopping flow sub-stepper when inside the 5 Quickeee commerce screens */}
      {inShoppingFlow ? (
        <div className="border-t border-taupe/45 bg-cream/90">
          <nav
            aria-label="Shopping flow steps"
            className="mx-auto flex max-w-[1180px] gap-1 overflow-x-auto px-[clamp(16px,4vw,40px)] py-1.5"
          >
            {SHOP_STEPS.map((step) => {
              const active = pathname.startsWith(step.href);
              return (
                <Link
                  key={step.href}
                  href={step.href}
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    "whitespace-nowrap border-b-2 px-2.5 py-1 font-mono text-[0.68rem] transition-colors",
                    active
                      ? "border-ink font-bold text-ink"
                      : "border-transparent text-slate hover:text-ink"
                  )}
                >
                  {step.label}
                </Link>
              );
            })}
          </nav>
        </div>
      ) : null}

      {/* Mobile search bar on shop screen */}
      {isShop && onSearchChange ? (
        <div className="md:hidden border-t border-taupe/40 px-4 py-2">
          <label className="flex items-center gap-2 border-b border-taupe pb-1 focus-within:border-ink">
            <Search className="h-3.5 w-3.5 text-slate shrink-0" />
            <input
              type="search"
              value={search}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="search pieces by name or brand"
              aria-label="Search pieces"
              className="w-full bg-transparent text-[0.88rem] text-ink placeholder:text-slate/70 focus:outline-none"
            />
            {search ? (
              <button
                type="button"
                onClick={() => onSearchChange("")}
                aria-label="Clear search"
                className="text-slate hover:text-ink cursor-pointer"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            ) : null}
          </label>
        </div>
      ) : null}
    </header>
  );
}
