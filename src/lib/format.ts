import { commerce } from "@/config/brand";

const fmt = new Intl.NumberFormat(commerce.locale, {
  style: "currency",
  currency: commerce.currency,
  maximumFractionDigits: 0,
});

/** "ARS $29.900" style used across the store */
export function money(n: number) {
  return `${commerce.currency} ${fmt.format(n).replace(/\s/g, "").replace(/^ARS/, "")}`;
}

export function cn(...c: (string | false | null | undefined)[]) {
  return c.filter(Boolean).join(" ");
}
