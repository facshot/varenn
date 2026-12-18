import { brand } from "@/config/brand";
import type { CartLine } from "../types";
import type { Totals } from "../pricing";
import { money } from "../format";

/** Builds a wa.me deep link with the order summary. Works without any API. */
export function whatsappOrderLink(lines: CartLine[], totals: Totals, orderId: string, customer?: { name?: string }) {
  const rows = lines.map((l) => `• ${l.qty} × ${l.name} — ${l.colorName} / ${l.size} — ${money(l.price * l.qty)}`);
  const text = [
    `Hola ${brand.name}! Quiero confirmar el pedido ${orderId}.`,
    customer?.name ? `Nombre: ${customer.name}` : "",
    "",
    ...rows,
    "",
    `Subtotal: ${money(totals.subtotal)}`,
    totals.discount ? `Descuento: -${money(totals.discount)}` : "",
    `Envío: ${totals.shipping ? money(totals.shipping) : "sin cargo"}`,
    `Total: ${money(totals.total)}`,
  ]
    .filter((r, i, a) => r !== "" || a[i - 1] !== "")
    .join("\n");
  return `https://wa.me/${brand.contact.whatsapp}?text=${encodeURIComponent(text)}`;
}
