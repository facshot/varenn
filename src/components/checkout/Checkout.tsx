"use client";
import Link from "next/link";
import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Check, Lock, MessageCircle } from "lucide-react";
import { brand, commerce } from "@/config/brand";
import { useCart } from "@/store/cart";
import { computeTotals, type Totals } from "@/lib/pricing";
import { cn, money } from "@/lib/format";
import { useHydrated } from "@/hooks/useMedia";
import { paymentProviders, newOrderId, type CheckoutCustomer } from "@/lib/integrations/payments";
import { whatsappOrderLink } from "@/lib/integrations/whatsapp";
import type { CartLine } from "@/lib/types";
import { ProductImage } from "../product/ProductImage";

type Errors = Partial<Record<keyof CheckoutCustomer, string>>;
const EMPTY: CheckoutCustomer = { email: "", name: "", phone: "", address: "", city: "", province: "", zip: "", notes: "" };

function validate(c: CheckoutCustomer, pickup: boolean): Errors {
  const e: Errors = {};
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(c.email)) e.email = "Ingresá un email válido.";
  if (c.name.trim().length < 3) e.name = "Ingresá tu nombre completo.";
  if (c.phone.replace(/\D/g, "").length < 8) e.phone = "Ingresá un teléfono de contacto.";
  if (!pickup) {
    if (c.address.trim().length < 5) e.address = "Ingresá la dirección de entrega.";
    if (c.city.trim().length < 2) e.city = "Ingresá la ciudad.";
    if (c.province.trim().length < 2) e.province = "Ingresá la provincia.";
    if (!/^[A-Za-z]?\d{4}[A-Za-z]{0,3}$/.test(c.zip.trim())) e.zip = "Código postal inválido (ej. 1414 o C1414ABC).";
  }
  return e;
}

export function Checkout() {
  const hydrated = useHydrated();
  const { lines, coupon, shippingId, setShipping, clear } = useCart();
  const [customer, setCustomer] = useState<CheckoutCustomer>(EMPTY);
  const [errors, setErrors] = useState<Errors>({});
  const [provider, setProvider] = useState(paymentProviders[0].id);
  const [status, setStatus] = useState<"idle" | "processing" | "error">("idle");
  const [message, setMessage] = useState("");
  const [order, setOrder] = useState<null | { id: string; lines: CartLine[]; totals: Totals; name: string }>(null);
  const items = hydrated ? lines : [];
  const totals = computeTotals(items, coupon, shippingId);
  const pickup = shippingId === "pickup";

  const field = (k: keyof CheckoutCustomer) => ({
    id: `co-${k}`,
    value: customer[k] ?? "",
    onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
      setCustomer({ ...customer, [k]: e.target.value });
      if (errors[k]) setErrors({ ...errors, [k]: undefined });
    },
    "aria-invalid": !!errors[k],
    "aria-describedby": errors[k] ? `co-${k}-err` : undefined,
  });

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const errs = validate(customer, pickup);
    setErrors(errs);
    if (Object.keys(errs).length) {
      document.getElementById(`co-${Object.keys(errs)[0]}`)?.focus();
      return;
    }
    const p = paymentProviders.find((x) => x.id === provider)!;
    setStatus("processing");
    const id = newOrderId();
    const res = await p.createPayment({
      orderId: id,
      lines: items.map(({ slug, colorId, size, qty }) => ({ slug, colorId, size, qty })),
      customer,
      shippingId,
      coupon,
    });
    if (res.status === "approved") {
      setOrder({ id, lines: items, totals, name: customer.name });
      clear();
      setStatus("idle");
      window.scrollTo({ top: 0, behavior: "smooth" });
    } else if (res.status === "redirect" && res.redirectUrl) {
      window.location.assign(res.redirectUrl);
    } else {
      setStatus("error");
      setMessage(res.message ?? "No se pudo procesar el pago.");
    }
  };

  if (order) return <Confirmation order={order} />;

  if (hydrated && items.length === 0) {
    return (
      <div data-nav="light" className="flex min-h-[80dvh] flex-col items-center justify-center gap-6 px-5 pt-24 text-center">
        <h1 className="font-serif text-4xl italic">Tu carrito está vacío.</h1>
        <Link href="/shop" className="label border border-carbon px-6 py-3">Ir a la colección</Link>
      </div>
    );
  }

  return (
    <div data-nav="light" className="mx-auto max-w-[1400px] px-5 pb-24 pt-28 md:px-10 md:pt-36">
      <div className="mb-12 flex items-end justify-between gap-4 border-b border-carbon pb-6">
        <h1 className="text-[2.8rem] font-medium leading-none tracking-[-0.05em] md:text-[4.5rem]">Checkout</h1>
        <p className="label flex items-center gap-2 text-ink-soft"><Lock size={12} /> Demo · no se procesan pagos</p>
      </div>
      <form onSubmit={submit} noValidate className="grid gap-14 md:grid-cols-12" data-testid="checkout-form">
        <div className="space-y-14 md:col-span-7">
          <Section n="01" title="Contacto">
            <div className="grid gap-5 md:grid-cols-2">
              <Field label="Email" err={errors.email} k="email" className="md:col-span-2"><input type="email" autoComplete="email" {...field("email")} /></Field>
              <Field label="Nombre y apellido" err={errors.name} k="name"><input autoComplete="name" {...field("name")} /></Field>
              <Field label="Teléfono" err={errors.phone} k="phone"><input type="tel" autoComplete="tel" {...field("phone")} /></Field>
            </div>
          </Section>

          <Section n="02" title="Entrega">
            <div className="mb-8 space-y-2" role="radiogroup" aria-label="Método de envío">
              {commerce.shippingOptions.map((o) => (
                <label key={o.id} className={cn("flex cursor-pointer items-center justify-between border px-4 py-4 text-[14px] transition-colors", shippingId === o.id ? "border-carbon" : "border-carbon/15")}>
                  <span className="flex items-center gap-3">
                    <input type="radio" name="shipping" value={o.id} checked={shippingId === o.id} onChange={() => setShipping(o.id)} className="accent-carbon" />
                    {o.label}
                  </span>
                  <span className="tabular-nums text-ink-soft">{o.price === 0 || totals.freeShipping ? "Sin cargo" : money(o.price)}</span>
                </label>
              ))}
            </div>
            <AnimatePresence initial={false}>
              {!pickup && (
                <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden">
                  <div className="grid gap-5 md:grid-cols-2">
                    <Field label="Dirección" err={errors.address} k="address" className="md:col-span-2"><input autoComplete="street-address" {...field("address")} /></Field>
                    <Field label="Ciudad" err={errors.city} k="city"><input autoComplete="address-level2" {...field("city")} /></Field>
                    <Field label="Provincia" err={errors.province} k="province"><input autoComplete="address-level1" {...field("province")} /></Field>
                    <Field label="Código postal" err={errors.zip} k="zip"><input autoComplete="postal-code" {...field("zip")} /></Field>
                    <Field label="Notas (opcional)" k="notes" className="md:col-span-2"><textarea rows={2} {...field("notes")} /></Field>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </Section>

          <Section n="03" title="Pago">
            <div className="space-y-2" role="radiogroup" aria-label="Medio de pago">
              {paymentProviders.map((p) => (
                <label key={p.id} className={cn("flex cursor-pointer items-center gap-3 border px-4 py-4 text-[14px]", provider === p.id ? "border-carbon" : "border-carbon/15")}>
                  <input type="radio" name="provider" value={p.id} checked={provider === p.id} onChange={() => setProvider(p.id)} className="accent-carbon" />
                  {p.label}
                </label>
              ))}
            </div>
            <p className="mt-4 text-[13px] leading-relaxed text-ink-soft">
              Esta demo no solicita datos de tarjeta. La integración con Mercado Pago queda preparada en <code className="font-mono text-[12px]">src/lib/integrations/payments.ts</code>.
            </p>
          </Section>
        </div>

        <aside className="md:col-span-5">
          <div className="bg-stone p-5 md:sticky md:top-24 md:p-7">
            <h2 className="label mb-5">Resumen del pedido</h2>
            <ul className="divide-y divide-carbon/10">
              {items.map((l) => (
                <li key={l.key} className="flex gap-4 py-4">
                  <div className="relative h-20 w-16 shrink-0 overflow-hidden bg-bone">
                    <ProductImage media={l.image} color={l.hex} sizes="64px" />
                    <span className="label absolute -right-0 -top-0 bg-carbon px-1.5 py-0.5 text-[9px] text-bone">{l.qty}</span>
                  </div>
                  <div className="flex-1 text-[13px]">
                    <p className="font-medium">{l.name}</p>
                    <p className="label mt-1 text-ink-soft">{l.colorName} · {l.size === "U" ? "Único" : l.size}</p>
                  </div>
                  <span className="text-[13px] tabular-nums">{money(l.price * l.qty)}</span>
                </li>
              ))}
            </ul>
            <SummaryTotals totals={totals} coupon={coupon} />
            <button
              type="submit"
              disabled={status === "processing" || items.length === 0}
              className="mt-6 flex h-13 w-full items-center justify-center gap-2 bg-carbon py-4 text-[13px] font-medium tracking-[0.06em] text-bone transition-opacity disabled:opacity-60"
              data-testid="place-order"
            >
              {status === "processing" ? (
                <>
                  <span className="h-3.5 w-3.5 animate-spin rounded-full border border-bone/30 border-t-bone" /> Procesando…
                </>
              ) : (
                <>Confirmar pedido · {money(totals.total)}</>
              )}
            </button>
            {status === "error" && <p className="mt-3 text-[13px] text-olive" role="alert">{message}</p>}
          </div>
        </aside>
      </form>
    </div>
  );
}

function SummaryTotals({ totals, coupon }: { totals: Totals; coupon: string | null }) {
  return (
    <dl className="mt-4 space-y-2 border-t border-carbon/10 pt-4 text-[13px]">
      <div className="flex justify-between text-ink-soft"><dt>Subtotal</dt><dd className="tabular-nums">{money(totals.subtotal)}</dd></div>
      {totals.discount > 0 && <div className="flex justify-between text-ink-soft"><dt>Descuento {coupon}</dt><dd className="tabular-nums">− {money(totals.discount)}</dd></div>}
      <div className="flex justify-between text-ink-soft"><dt>Envío</dt><dd className="tabular-nums">{totals.shipping ? money(totals.shipping) : "Sin cargo"}</dd></div>
      <div className="flex justify-between pt-2 text-[16px] font-medium"><dt>Total</dt><dd className="tabular-nums" data-testid="checkout-total">{money(totals.total)}</dd></div>
    </dl>
  );
}

function Section({ n, title, children }: { n: string; title: string; children: React.ReactNode }) {
  return (
    <section>
      <h2 className="mb-6 flex items-baseline gap-4">
        <span className="label text-ink-soft">{n}</span>
        <span className="text-2xl font-medium tracking-[-0.03em]">{title}</span>
      </h2>
      {children}
    </section>
  );
}

function Field({ label, err, k, children, className }: { label: string; err?: string; k: keyof CheckoutCustomer; children: React.ReactElement; className?: string }) {
  return (
    <div className={cn("flex flex-col", className)}>
      <label htmlFor={`co-${k}`} className="label mb-2 text-ink-soft">{label}</label>
      <div className={cn("border-b transition-colors focus-within:border-carbon [&>*]:w-full [&>*]:bg-transparent [&>*]:py-2.5 [&>*]:text-[15px] [&>*]:outline-none", err ? "border-olive" : "border-carbon/20")}>
        {children}
      </div>
      {err && <p id={`co-${k}-err`} className="mt-1.5 text-[12px] text-olive">{err}</p>}
    </div>
  );
}

function Confirmation({ order }: { order: { id: string; lines: CartLine[]; totals: Totals; name: string } }) {
  return (
    <div data-nav="light" className="mx-auto flex min-h-[80dvh] max-w-2xl flex-col items-center justify-center px-5 pb-24 pt-32 text-center" data-testid="order-confirmed">
      <motion.span
        initial={{ scale: 0, rotate: -40 }}
        animate={{ scale: 1, rotate: 0 }}
        transition={{ type: "spring", stiffness: 260, damping: 18 }}
        className="flex h-16 w-16 items-center justify-center rounded-full bg-carbon text-bone"
      >
        <Check size={26} strokeWidth={1.4} />
      </motion.span>
      <p className="label mt-8 text-ink-soft">Pedido {order.id}</p>
      <h1 className="mt-3 text-[2.6rem] font-medium leading-[0.95] tracking-[-0.045em] md:text-[4rem]">Gracias, {order.name.split(" ")[0]}.</h1>
      <p className="mt-5 max-w-md text-[15px] leading-relaxed text-ink-soft">
        Tu pedido de demostración fue registrado por {money(order.totals.total)}. No se realizó ningún cobro. Podés confirmarlo con {brand.name} por WhatsApp.
      </p>
      <div className="mt-10 flex flex-col gap-3 sm:flex-row">
        <a
          href={whatsappOrderLink(order.lines, order.totals, order.id, { name: order.name })}
          target="_blank"
          rel="noopener noreferrer"
          className="flex h-12 items-center justify-center gap-2 bg-carbon px-6 text-[13px] tracking-[0.06em] text-bone"
        >
          <MessageCircle size={16} strokeWidth={1.4} /> Enviar pedido por WhatsApp
        </a>
        <Link href="/shop" className="flex h-12 items-center justify-center border border-carbon px-6 text-[13px] tracking-[0.06em]">
          Seguir explorando
        </Link>
      </div>
    </div>
  );
}
