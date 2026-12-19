"use client";

import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import type {
  OutfitRecommendation,
  RecommendationBatch,
  StylingPreferences,
  WardrobeItem,
} from "@/types/stylist";
import { clearAllWardrobeImages, deleteWardrobeImage } from "@/lib/imageDb";

export interface MockAccount {
  name: string;
  email: string;
  signedInAt: string;
}

export const DEFAULT_PREFERENCES: StylingPreferences = {
  gender: "Unisex",
  occasion: "Casual outing",
  aesthetic: "Minimal",
  preferredColors: ["white", "beige", "black"],
  preferredFit: "Any",
  weather: "Any",
  modesty: "No preference",
  focusItemIds: [],
};

interface StylistStoreState {
  account: MockAccount | null;
  wardrobe: WardrobeItem[];
  preferences: StylingPreferences;
  currentBatch: RecommendationBatch | null;
  savedOutfits: OutfitRecommendation[];
  history: RecommendationBatch[];

  loginMock: (name: string, email: string) => void;
  logoutMock: () => void;
  deleteMockAccount: () => void;

  addWardrobeItem: (item: WardrobeItem) => void;
  addWardrobeItems: (items: WardrobeItem[]) => void;
  updateWardrobeItem: (id: string, patch: Partial<WardrobeItem>) => void;
  deleteWardrobeItem: (id: string) => void;

  updatePreferences: (patch: Partial<StylingPreferences>) => void;
  togglePreferredColor: (colorId: string) => void;
  toggleFocusItem: (itemId: string) => void;

  setCurrentBatch: (batch: RecommendationBatch) => void;
  toggleSaveOutfit: (outfit: OutfitRecommendation) => boolean;
  removeSavedOutfit: (id: string) => void;
  loadHistoryBatch: (batchId: string) => void;
}

export const useStylistStore = create<StylistStoreState>()(
  persist(
    (set, get) => ({
      account: null,
      wardrobe: [],
      preferences: DEFAULT_PREFERENCES,
      currentBatch: null,
      savedOutfits: [],
      history: [],

      loginMock: (name, email) =>
        set({
          account: {
            name: name.trim(),
            email: email.trim().toLowerCase(),
            signedInAt: new Date().toISOString(),
          },
        }),

      logoutMock: () => set({ account: null }),

      deleteMockAccount: () => {
        void clearAllWardrobeImages();
        set({
          account: null,
          wardrobe: [],
          preferences: DEFAULT_PREFERENCES,
          currentBatch: null,
          savedOutfits: [],
          history: [],
        });
      },

      addWardrobeItem: (item) =>
        set((state) => ({
          wardrobe: [item, ...state.wardrobe],
        })),

      addWardrobeItems: (items) =>
        set((state) => ({
          wardrobe: [...items, ...state.wardrobe],
        })),

      updateWardrobeItem: (id, patch) =>
        set((state) => ({
          wardrobe: state.wardrobe.map((item) =>
            item.id === id ? { ...item, ...patch } : item
          ),
        })),

      deleteWardrobeItem: (id) => {
        void deleteWardrobeImage(id);
        set((state) => ({
          wardrobe: state.wardrobe.filter((item) => item.id !== id),
          preferences: {
            ...state.preferences,
            focusItemIds: state.preferences.focusItemIds.filter((f) => f !== id),
          },
        }));
      },

      updatePreferences: (patch) =>
        set((state) => ({
          preferences: { ...state.preferences, ...patch },
        })),

      togglePreferredColor: (colorId) =>
        set((state) => {
          const exists = state.preferences.preferredColors.includes(colorId);
          return {
            preferences: {
              ...state.preferences,
              preferredColors: exists
                ? state.preferences.preferredColors.filter((c) => c !== colorId)
                : [...state.preferences.preferredColors, colorId],
            },
          };
        }),

      toggleFocusItem: (itemId) =>
        set((state) => {
          const exists = state.preferences.focusItemIds.includes(itemId);
          return {
            preferences: {
              ...state.preferences,
              focusItemIds: exists
                ? state.preferences.focusItemIds.filter((id) => id !== itemId)
                : [...state.preferences.focusItemIds, itemId],
            },
          };
        }),

      setCurrentBatch: (batch) =>
        set((state) => ({
          currentBatch: batch,
          history: [batch, ...state.history.filter((h) => h.id !== batch.id)].slice(
            0,
            10
          ),
        })),

      toggleSaveOutfit: (outfit) => {
        const exists = get().savedOutfits.some((o) => o.id === outfit.id);
        set((state) => ({
          savedOutfits: exists
            ? state.savedOutfits.filter((o) => o.id !== outfit.id)
            : [outfit, ...state.savedOutfits],
        }));
        return !exists;
      },

      removeSavedOutfit: (id) =>
        set((state) => ({
          savedOutfits: state.savedOutfits.filter((o) => o.id !== id),
        })),

      loadHistoryBatch: (batchId) => {
        const found = get().history.find((h) => h.id === batchId);
        if (found) {
          set({ currentBatch: found, preferences: found.preferences });
        }
      },
    }),
    {
      name: "vybe-stylist-v1",
      storage: createJSONStorage(() => localStorage),
    }
  )
);
