"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { categories, getProduct } from "@/config/catalog";
import { money } from "@/lib/format";
import { useCart } from "@/store/cart";
import { ProductGallery } from "./ProductGallery";
import { PurchasePanel, usePurchase } from "./PurchasePanel";

export function ProductDetail({ slug }: { slug: string }) {
  const product = getProduct(slug)!;
  const purchase = usePurchase(product);
  const { changeColor } = purchase;

  // ?color= deep link (read after mount so the page stays statically rendered)
  useEffect(() => {
    const id = new URLSearchParams(window.location.search).get("color");
    if (id && id !== product.colors[0].id && product.colors.some((c) => c.id === id)) changeColor(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [product.slug]);
  const panelRef = useRef<HTMLDivElement>(null);
  const [panelVisible, setPanelVisible] = useState(true);
  const add = useCart((s) => s.add);
  const setOpen = useCart((s) => s.setOpen);
  const cat = categories.find((c) => c.id === product.category);

  // mobile sticky bar: shown whenever the real "Agregar" button is off-screen
  // (below the gallery on arrival, or scrolled past while reading)
  useEffect(() => {
    const btn = panelRef.current?.querySelector('[data-testid="pdp-add"]');
    if (!btn) return;
    const io = new IntersectionObserver(([e]) => setPanelVisible(e.isIntersecting));
    io.observe(btn);
    return () => io.disconnect();
  }, []);

  const stickyAdd = () => {
    if (!purchase.size) {
      panelRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
      return;
    }
    add(
      { slug: product.slug, name: product.name, colorId: purchase.color.id, colorName: purchase.color.name, size: purchase.size, price: product.price, image: purchase.color.media[0], hex: purchase.color.hex },
      purchase.qty,
    );
    setOpen(true);
  };

  return (
    <div data-nav="light" className="mx-auto max-w-[1800px] px-0 pb-20 pt-16 lg:px-10 lg:pb-32 lg:pt-28">
      <nav aria-label="Ruta" className="label hidden gap-2 px-5 pb-6 text-ink-soft lg:flex lg:px-0">
        <Link href="/shop" className="link-draw">Colección</Link> /
        <Link href={`/shop?c=${product.category}`} className="link-draw">{cat?.label}</Link> /
        <span className="text-carbon">{product.name}</span>
      </nav>
      <div className="grid gap-10 lg:grid-cols-12 lg:gap-12">
        <div className="lg:col-span-7">
          <ProductGallery product={product} color={purchase.color} />
        </div>
        <div className="px-5 lg:col-span-5 lg:px-0">
          <div className="lg:sticky lg:top-24">
            <p className="label text-ink-soft">{product.tags.join(" · ")}</p>
            <h1 className="mt-3 text-[2.4rem] font-medium leading-[0.95] tracking-[-0.045em] lg:text-[3.4rem]">{product.name}</h1>
            <p className="mt-4 text-xl tabular-nums" data-testid="pdp-price">{money(product.price)}</p>
            <div ref={panelRef} className="mt-10">
              <PurchasePanel product={product} purchase={purchase} idPrefix="pdp" />
            </div>
          </div>
        </div>
      </div>

      <AnimatePresence>
        {!panelVisible && (
          <motion.div
            className="fixed inset-x-0 bottom-0 z-40 flex items-center gap-3 border-t border-line bg-bone/95 px-4 py-3 backdrop-blur lg:hidden"
            style={{ paddingBottom: "max(0.75rem, env(safe-area-inset-bottom))" }}
            initial={{ y: "100%" }}
            animate={{ y: 0 }}
            exit={{ y: "100%" }}
            transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
            data-testid="sticky-buy"
          >
            <span className="h-6 w-6 shrink-0 rounded-full" style={{ background: purchase.color.hex, boxShadow: "inset 0 0 0 1px rgba(23,23,23,.15)" }} />
            <div className="min-w-0 flex-1">
              <p className="truncate text-[13px] font-medium">{product.name}</p>
              <p className="label text-ink-soft">
                {purchase.color.name} · {purchase.size ?? "Elegí talle"}
              </p>
            </div>
            <button onClick={stickyAdd} className="h-11 bg-carbon px-5 text-[13px] text-bone">
              {purchase.size ? `Agregar · ${money(product.price * purchase.qty)}` : "Elegir talle"}
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
