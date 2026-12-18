"use client";
import Link from "next/link";
import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Minus, Plus, X } from "lucide-react";
import { commerce } from "@/config/brand";
import { useCart } from "@/store/cart";
import { computeTotals } from "@/lib/pricing";
import { money } from "@/lib/format";
import { useHydrated } from "@/hooks/useMedia";
import { Dialog } from "../ui/Dialog";
import { ProductImage } from "../product/ProductImage";

export function CartDrawer() {
  const { open, setOpen, lines, setQty, remove, coupon, applyCoupon, removeCoupon, shippingId, lastAdded } = useCart();
  const hydrated = useHydrated();
  const [code, setCode] = useState("");
  const [couponMsg, setCouponMsg] = useState<string | null>(null);
  const items = hydrated ? lines : [];
  const totals = computeTotals(items, coupon, shippingId);
  const remaining = Math.max(0, commerce.freeShippingFrom - (totals.subtotal - totals.discount));
  const progress = Math.min(1, (totals.subtotal - totals.discount) / commerce.freeShippingFrom);

  return (
    <Dialog open={open} onClose={() => setOpen(false)} title={`Carrito (${items.reduce((n, l) => n + l.qty, 0)})`} side="right" testId="cart-drawer">
      {items.length === 0 ? (
        <div className="flex flex-1 flex-col items-center justify-center gap-6 p-10 text-center">
          <p className="font-serif text-3xl italic">Tu carrito está vacío.</p>
          <Link href="/shop" onClick={() => setOpen(false)} className="label border border-carbon px-6 py-3 transition-colors hover:bg-carbon hover:text-bone">
            Explorar la colección
          </Link>
        </div>
      ) : (
        <>
          <div className="border-b border-line px-5 py-4 md:px-7">
            <p className="label text-ink-soft" aria-live="polite">
              {totals.freeShipping ? "Tenés envío sin cargo" : `Te faltan ${money(remaining)} para el envío gratis`}
            </p>
            <div className="mt-2 h-px w-full bg-line">
              <motion.div className="h-px bg-carbon" initial={false} animate={{ width: `${(totals.freeShipping ? 1 : progress) * 100}%` }} transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }} />
            </div>
          </div>
          <ul className="flex-1 overflow-y-auto px-5 md:px-7" data-testid="cart-lines">
            <AnimatePresence initial={false}>
              {items.map((l) => (
                <motion.li
                  key={l.key}
                  layout
                  initial={{ opacity: 0, x: 40 }}
                  animate={{ opacity: 1, x: 0, backgroundColor: l.key === lastAdded ? ["#ecebe6", "rgba(0,0,0,0)"] : "rgba(0,0,0,0)" }}
                  exit={{ opacity: 0, x: -40, height: 0 }}
                  transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
                  className="flex gap-4 border-b border-line py-5"
                  data-testid="cart-line"
                >
                  <div className="relative h-28 w-22 shrink-0 overflow-hidden bg-stone" style={{ width: 88 }}>
                    <ProductImage media={l.image} color={l.hex} sizes="88px" />
                  </div>
                  <div className="flex flex-1 flex-col">
                    <div className="flex justify-between gap-3">
                      <Link href={`/product/${l.slug}`} onClick={() => setOpen(false)} className="text-[14px] font-medium leading-snug">
                        {l.name}
                      </Link>
                      <button onClick={() => remove(l.key)} aria-label={`Eliminar ${l.name} ${l.colorName} ${l.size}`} className="-mr-1 -mt-1 p-1 text-ink-soft hover:text-carbon">
                        <X size={15} strokeWidth={1.4} />
                      </button>
                    </div>
                    <p className="label mt-1 flex items-center gap-2 text-ink-soft">
                      <span className="inline-block h-2.5 w-2.5 rounded-full border border-carbon/10" style={{ background: l.hex }} />
                      {l.colorName} · {l.size === "U" ? "Único" : l.size}
                    </p>
                    <div className="mt-auto flex items-center justify-between pt-3">
                      <div className="flex items-center border border-carbon/15">
                        <button className="p-2 disabled:opacity-30" onClick={() => setQty(l.key, l.qty - 1)} disabled={l.qty <= 1} aria-label="Restar uno">
                          <Minus size={12} />
                        </button>
                        <span className="w-6 text-center text-[13px] tabular-nums" data-testid="line-qty">{l.qty}</span>
                        <button className="p-2 disabled:opacity-30" onClick={() => setQty(l.key, l.qty + 1)} disabled={l.qty >= 10} aria-label="Sumar uno">
                          <Plus size={12} />
                        </button>
                      </div>
                      <span className="text-[14px] tabular-nums">{money(l.price * l.qty)}</span>
                    </div>
                  </div>
                </motion.li>
              ))}
            </AnimatePresence>
          </ul>
          <div className="border-t border-line bg-bone px-5 py-5 md:px-7">
            {coupon ? (
              <div className="label mb-4 flex items-center justify-between">
                <span>Cupón {coupon} — {totals.couponLabel}</span>
                <button onClick={removeCoupon} className="link-draw">Quitar</button>
              </div>
            ) : (
              <form
                className="mb-4"
                onSubmit={(e) => {
                  e.preventDefault();
                  const ok = applyCoupon(code);
                  setCouponMsg(ok ? null : "Cupón no válido. Probá VARENN10, STUDIO01 o ENVIOGRATIS.");
                  if (ok) setCode("");
                }}
              >
                <div className="flex border-b border-carbon/20 focus-within:border-carbon">
                  <label htmlFor="coupon" className="sr-only">Cupón de descuento</label>
                  <input id="coupon" value={code} onChange={(e) => setCode(e.target.value)} placeholder="Cupón de descuento" className="w-full bg-transparent py-2 text-[13px] uppercase outline-none placeholder:normal-case" data-testid="coupon-input" />
                  <button className="label px-2" type="submit">Aplicar</button>
                </div>
                {couponMsg && <p className="mt-2 text-[12px] text-olive" role="alert">{couponMsg}</p>}
              </form>
            )}
            <dl className="space-y-1.5 text-[13px]">
              <Row k="Subtotal" v={money(totals.subtotal)} />
              {totals.discount > 0 && <Row k="Descuento" v={`− ${money(totals.discount)}`} />}
              <Row k="Envío" v={totals.shipping ? money(totals.shipping) : "Sin cargo"} />
              <div className="flex justify-between pt-2 text-[15px] font-medium">
                <dt>Total</dt>
                <dd className="tabular-nums" data-testid="cart-total">{money(totals.total)}</dd>
              </div>
            </dl>
            <Link
              href="/checkout"
              onClick={() => setOpen(false)}
              data-testid="go-checkout"
              className="mt-5 flex h-12 items-center justify-center bg-carbon text-[13px] font-medium tracking-[0.06em] text-bone transition-transform active:scale-[0.985]"
            >
              Finalizar compra
            </Link>
          </div>
        </>
      )}
    </Dialog>
  );
}

function Row({ k, v }: { k: string; v: string }) {
  return (
    <div className="flex justify-between text-ink-soft">
      <dt>{k}</dt>
      <dd className="tabular-nums">{v}</dd>
    </div>
  );
}
