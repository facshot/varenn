/**
 * Payment provider boundary. The demo ships with `demoProvider` (no money is
 * moved). To connect Mercado Pago:
 *  1. Create a Route Handler (src/app/api/checkout/route.ts) that uses the
 *     official SDK *server-side* with MP_ACCESS_TOKEN from env vars.
 *  2. Recompute prices on the server from src/config/catalog.ts — never trust
 *     client totals — and create a Preference with items + back_urls.
 *  3. Implement `mercadoPagoProvider.createPayment` to POST the cart to that
 *     route and redirect to the returned `init_point`.
 *  4. Add a webhook route to confirm payments before fulfilling orders.
 */
import type { CartLine } from "../types";

export interface CheckoutCustomer {
  email: string;
  name: string;
  phone: string;
  address: string;
  city: string;
  province: string;
  zip: string;
  notes?: string;
}

export interface PaymentRequest {
  orderId: string;
  lines: Pick<CartLine, "slug" | "colorId" | "size" | "qty">[];
  customer: CheckoutCustomer;
  shippingId: string;
  coupon: string | null;
}

export interface PaymentResult {
  status: "approved" | "redirect" | "error";
  redirectUrl?: string;
  message?: string;
}

export interface PaymentProvider {
  id: string;
  label: string;
  createPayment(req: PaymentRequest): Promise<PaymentResult>;
}

export const demoProvider: PaymentProvider = {
  id: "demo",
  label: "Pago de demostración (no se procesa dinero)",
  async createPayment() {
    await new Promise((r) => setTimeout(r, 900));
    return { status: "approved" };
  },
};

export const mercadoPagoProvider: PaymentProvider = {
  id: "mercadopago",
  label: "Mercado Pago (pendiente de configuración)",
  async createPayment() {
    return { status: "error", message: "Mercado Pago aún no está configurado en esta demo." };
  },
};

export const paymentProviders = [demoProvider, mercadoPagoProvider];

export function newOrderId() {
  const n = Math.floor(Math.random() * 90000 + 10000);
  return `VRN-${n}`;
}
