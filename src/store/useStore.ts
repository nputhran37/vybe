"use client";

import { useSyncExternalStore } from "react";
import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import type {
  Address,
  CartItem,
  Order,
  PaymentMethodType,
  Product,
} from "@/types/store";
import { findProductById } from "@/data/catalog";
import { COUPONS } from "@/data/coupons";
import { INITIAL_ADDRESSES } from "@/data/addresses";

export interface ToastMessage {
  id: number;
  message: string;
  undoLabel?: string;
  onUndo?: "restore-removed";
}

interface VybeStoreState {
  // Cart
  bag: CartItem[];
  lastRemovedItem: CartItem | null;
  // Wishlist
  wishlist: string[];
  // Coupon
  appliedCouponCode: string | null;
  // Addresses & checkout preferences
  addresses: Address[];
  selectedAddressId: string;
  deliverySlotId: string;
  lastPaymentMethod: PaymentMethodType | null;
  // Order confirmation
  lastOrder: Order | null;
  // Transient UI toast
  toast: ToastMessage | null;

  // Actions
  addToBag: (product: Product, variantId: string) => void;
  updateQuantity: (key: string, delta: number) => void;
  removeFromBag: (key: string) => void;
  restoreRemoved: () => void;
  changeItemVariant: (key: string, newVariantId: string) => void;
  moveToWishlist: (key: string) => void;
  clearBagAndSession: () => void;

  toggleWishlist: (productId: string) => void;

  applyCouponCode: (code: string) => void;
  removeCoupon: () => void;

  selectAddress: (id: string) => void;
  addAddress: (address: Omit<Address, "id">) => Address;
  setDeliverySlot: (slotId: string) => void;
  setLastPaymentMethod: (method: PaymentMethodType) => void;

  setLastOrder: (order: Order | null) => void;
  showToast: (
    message: string,
    options?: { undoLabel?: string; onUndo?: "restore-removed" }
  ) => void;
  dismissToast: () => void;
}

const makeKey = (productId: string, variantId: string) =>
  `${productId}::${variantId}`;

let toastSeq = 0;

export const useVybeStore = create<VybeStoreState>()(
  persist(
    (set, get) => ({
      bag: [],
      lastRemovedItem: null,
      wishlist: [],
      appliedCouponCode: null,
      addresses: INITIAL_ADDRESSES,
      selectedAddressId: INITIAL_ADDRESSES[0].id,
      deliverySlotId: "standard",
      lastPaymentMethod: null,
      lastOrder: null,
      toast: null,

      addToBag: (product, variantId) => {
        const variant =
          product.variants.find((v) => v.id === variantId) ??
          product.variants[0];
        if (!variant) return;

        const key = makeKey(product.id, variant.id);
        set((state) => {
          const existing = state.bag.find((item) => item.key === key);
          if (existing) {
            return {
              bag: state.bag.map((item) =>
                item.key === key
                  ? { ...item, quantity: item.quantity + 1 }
                  : item
              ),
              toast: {
                id: ++toastSeq,
                message: `Added another ${product.name} (${variant.label})`,
              },
            };
          }

          const newItem: CartItem = {
            key,
            productId: product.id,
            variantId: variant.id,
            variantLabel: variant.label,
            brand: product.brand,
            name: product.name,
            category: product.category,
            image: product.image,
            price: product.price,
            mrp: product.mrp,
            quantity: 1,
          };

          return {
            bag: [...state.bag, newItem],
            toast: {
              id: ++toastSeq,
              message: `Added to your bag — ${variant.label}`,
            },
          };
        });
      },

      updateQuantity: (key, delta) => {
        const item = get().bag.find((b) => b.key === key);
        if (!item) return;
        const nextQty = item.quantity + delta;
        if (nextQty <= 0) {
          get().removeFromBag(key);
          return;
        }
        set((state) => ({
          bag: state.bag.map((b) =>
            b.key === key ? { ...b, quantity: nextQty } : b
          ),
        }));
      },

      removeFromBag: (key) => {
        const target = get().bag.find((b) => b.key === key);
        if (!target) return;
        set((state) => ({
          bag: state.bag.filter((b) => b.key !== key),
          lastRemovedItem: target,
          toast: {
            id: ++toastSeq,
            message: "Removed from bag",
            undoLabel: "undo",
            onUndo: "restore-removed",
          },
        }));
      },

      restoreRemoved: () => {
        const removed = get().lastRemovedItem;
        if (!removed) return;
        set((state) => {
          const existing = state.bag.find((b) => b.key === removed.key);
          const bag = existing
            ? state.bag.map((b) =>
                b.key === removed.key
                  ? { ...b, quantity: b.quantity + removed.quantity }
                  : b
              )
            : [...state.bag, removed];
          return {
            bag,
            lastRemovedItem: null,
            toast: { id: ++toastSeq, message: "Restored to your bag" },
          };
        });
      },

      changeItemVariant: (key, newVariantId) => {
        set((state) => {
          const item = state.bag.find((b) => b.key === key);
          if (!item || item.variantId === newVariantId) return state;

          const product = findProductById(item.productId);
          const variant = product?.variants.find((v) => v.id === newVariantId);
          if (!variant) return state;

          const newKey = makeKey(item.productId, variant.id);
          const dupe = state.bag.find((b) => b.key === newKey);

          if (dupe) {
            return {
              bag: state.bag
                .filter((b) => b.key !== key)
                .map((b) =>
                  b.key === newKey
                    ? { ...b, quantity: b.quantity + item.quantity }
                    : b
                ),
            };
          }

          return {
            bag: state.bag.map((b) =>
              b.key === key
                ? {
                    ...b,
                    key: newKey,
                    variantId: variant.id,
                    variantLabel: variant.label,
                  }
                : b
            ),
          };
        });
      },

      moveToWishlist: (key) => {
        const target = get().bag.find((b) => b.key === key);
        if (!target) return;
        set((state) => {
          const has = state.wishlist.includes(target.productId);
          return {
            bag: state.bag.filter((b) => b.key !== key),
            wishlist: has
              ? state.wishlist
              : [...state.wishlist, target.productId],
            lastRemovedItem: target,
            toast: {
              id: ++toastSeq,
              message: "Moved to your wishlist",
              undoLabel: "undo",
              onUndo: "restore-removed",
            },
          };
        });
      },

      clearBagAndSession: () => {
        set({
          bag: [],
          lastRemovedItem: null,
          appliedCouponCode: null,
          lastOrder: null,
        });
      },

      toggleWishlist: (productId) => {
        set((state) => {
          const exists = state.wishlist.includes(productId);
          return {
            wishlist: exists
              ? state.wishlist.filter((id) => id !== productId)
              : [...state.wishlist, productId],
            toast: {
              id: ++toastSeq,
              message: exists ? "Removed from wishlist" : "Saved to wishlist",
            },
          };
        });
      },

      applyCouponCode: (code) => {
        const upper = code.trim().toUpperCase();
        set({
          appliedCouponCode: upper,
          toast: { id: ++toastSeq, message: `Applied ${upper}` },
        });
      },

      removeCoupon: () => {
        set({
          appliedCouponCode: null,
          toast: { id: ++toastSeq, message: "Coupon removed" },
        });
      },

      selectAddress: (id) => {
        set({ selectedAddressId: id });
      },

      addAddress: (addressInput) => {
        const newAddr: Address = {
          ...addressInput,
          id: `addr-${Date.now()}`,
        };
        set((state) => ({
          addresses: [newAddr, ...state.addresses],
          selectedAddressId: newAddr.id,
          toast: { id: ++toastSeq, message: "Delivery address added" },
        }));
        return newAddr;
      },

      setDeliverySlot: (slotId) => {
        set({ deliverySlotId: slotId });
      },

      setLastPaymentMethod: (method) => {
        set({ lastPaymentMethod: method });
      },

      setLastOrder: (order) => {
        set({ lastOrder: order });
      },

      showToast: (message, options) => {
        set({
          toast: {
            id: ++toastSeq,
            message,
            undoLabel: options?.undoLabel,
            onUndo: options?.onUndo,
          },
        });
      },

      dismissToast: () => {
        set({ toast: null });
      },
    }),
    {
      name: "vybe-store-v1",
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({
        bag: state.bag,
        wishlist: state.wishlist,
        appliedCouponCode: state.appliedCouponCode,
        addresses: state.addresses,
        selectedAddressId: state.selectedAddressId,
        deliverySlotId: state.deliverySlotId,
        lastPaymentMethod: state.lastPaymentMethod,
        lastOrder: state.lastOrder,
      }),
    }
  )
);

/**
 * Helper to look up the active Coupon object from its stored code.
 */
export function getAppliedCoupon(code: string | null) {
  if (!code) return null;
  return COUPONS.find((c) => c.code.toUpperCase() === code.toUpperCase()) ?? null;
}

const emptySubscribe = () => () => {};

/**
 * Hydration guard hook using useSyncExternalStore so SSR HTML always matches
 * the initial client render before localStorage state rehydrates.
 */
export function useHasHydrated(): boolean {
  return useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );
}
