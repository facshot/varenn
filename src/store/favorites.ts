"use client";
import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";

interface FavState {
  slugs: string[];
  toggle: (slug: string) => void;
}

export const useFavorites = create<FavState>()(
  persist(
    (set, get) => ({
      slugs: [],
      toggle: (slug) =>
        set({ slugs: get().slugs.includes(slug) ? get().slugs.filter((s) => s !== slug) : [...get().slugs, slug] }),
    }),
    { name: "varenn-favorites", storage: createJSONStorage(() => localStorage) },
  ),
);
