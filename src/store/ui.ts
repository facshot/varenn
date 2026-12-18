"use client";
import { create } from "zustand";

interface UiState {
  menuOpen: boolean;
  sizeGuide: null | "top" | "bottom" | "one-size";
  quickBuy: string | null;
  setMenu: (v: boolean) => void;
  openSizeGuide: (k: UiState["sizeGuide"]) => void;
  setQuickBuy: (slug: string | null) => void;
}

export const useUi = create<UiState>()((set) => ({
  menuOpen: false,
  sizeGuide: null,
  quickBuy: null,
  setMenu: (menuOpen) => set({ menuOpen }),
  openSizeGuide: (sizeGuide) => set({ sizeGuide }),
  setQuickBuy: (quickBuy) => set({ quickBuy }),
}));
