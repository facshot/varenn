"use client";
import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import { commerce } from "@/config/brand";
import type { CartLine } from "@/lib/types";

interface CartState {
  lines: CartLine[];
  open: boolean;
  coupon: string | null;
  shippingId: string;
  /** id of the last added line, used for the confirmation animation */
  lastAdded: string | null;
  add: (line: Omit<CartLine, "key" | "qty">, qty?: number) => void;
  setQty: (key: string, qty: number) => void;
  remove: (key: string) => void;
  clear: () => void;
  setOpen: (open: boolean) => void;
  applyCoupon: (code: string) => boolean;
  removeCoupon: () => void;
  setShipping: (id: string) => void;
}

export const lineKey = (slug: string, colorId: string, size: string) => `${slug}__${colorId}__${size}`;

export const useCart = create<CartState>()(
  persist(
    (set, get) => ({
      lines: [],
      open: false,
      coupon: null,
      shippingId: commerce.shippingOptions[0].id,
      lastAdded: null,
      add: (line, qty = 1) => {
        const key = lineKey(line.slug, line.colorId, line.size);
        const existing = get().lines.find((l) => l.key === key);
        set({
          lines: existing
            ? get().lines.map((l) => (l.key === key ? { ...l, qty: Math.min(10, l.qty + qty) } : l))
            : [...get().lines, { ...line, key, qty }],
          lastAdded: key,
        });
      },
      setQty: (key, qty) =>
        set({ lines: get().lines.map((l) => (l.key === key ? { ...l, qty: Math.max(1, Math.min(10, qty)) } : l)) }),
      remove: (key) => set({ lines: get().lines.filter((l) => l.key !== key) }),
      clear: () => set({ lines: [], coupon: null, lastAdded: null }),
      setOpen: (open) => set({ open }),
      applyCoupon: (code) => {
        const c = code.trim().toUpperCase();
        if (!commerce.coupons[c]) return false;
        set({ coupon: c });
        return true;
      },
      removeCoupon: () => set({ coupon: null }),
      setShipping: (shippingId) => set({ shippingId }),
    }),
    {
      name: "varenn-cart",
      version: 1,
      storage: createJSONStorage(() => localStorage),
      partialize: (s) => ({ lines: s.lines, coupon: s.coupon, shippingId: s.shippingId }),
    },
  ),
);

export const cartCount = (s: CartState) => s.lines.reduce((n, l) => n + l.qty, 0);
