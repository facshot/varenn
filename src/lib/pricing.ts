import { commerce } from "@/config/brand";
import type { CartLine } from "./types";

export interface Totals {
  subtotal: number;
  discount: number;
  shipping: number;
  total: number;
  couponLabel?: string;
  freeShipping: boolean;
}

export function computeTotals(lines: CartLine[], coupon: string | null, shippingId: string): Totals {
  const subtotal = lines.reduce((s, l) => s + l.price * l.qty, 0);
  const c = coupon ? commerce.coupons[coupon] : undefined;
  let discount = 0;
  if (c?.type === "percent") discount = Math.round((subtotal * c.value) / 100);
  if (c?.type === "fixed") discount = Math.min(c.value, subtotal);
  const opt = commerce.shippingOptions.find((o) => o.id === shippingId) ?? commerce.shippingOptions[0];
  const freeShipping = c?.type === "shipping" || subtotal - discount >= commerce.freeShippingFrom;
  const shipping = lines.length === 0 || freeShipping ? 0 : opt.price;
  return { subtotal, discount, shipping, total: Math.max(0, subtotal - discount + shipping), couponLabel: c?.label, freeShipping };
}
