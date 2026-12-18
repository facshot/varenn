"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import { Check, Heart, Plus } from "lucide-react";
import { commerce } from "@/config/brand";
import type { Product, Size } from "@/lib/types";
import { cn, money } from "@/lib/format";
import { useCart } from "@/store/cart";
import { useFavorites } from "@/store/favorites";
import { useUi } from "@/store/ui";
import { useHydrated } from "@/hooks/useMedia";
import { ColorSwatches, QuantityStepper, SizeSelector } from "./VariantSelector";

/** Selection state shared by media stage + panel. */
export function usePurchase(product: Product, initialColor?: string) {
  const [colorId, setColorId] = useState(initialColor ?? product.colors[0].id);
  const [size, setSize] = useState<Size | null>(product.sizes.length === 1 ? product.sizes[0] : null);
  const [qty, setQty] = useState(1);
  const color = product.colors.find((c) => c.id === colorId) ?? product.colors[0];
  const changeColor = (id: string) => {
    setColorId(id);
    const next = product.colors.find((c) => c.id === id);
    // keep the size only if it is still in stock for the new colour
    if (size && next && (next.stock[size] ?? 0) <= 0) setSize(null);
  };
  return { colorId, color, changeColor, size, setSize, qty, setQty };
}

export type Purchase = ReturnType<typeof usePurchase>;

export function PurchasePanel({
  product,
  purchase,
  tone = "light",
  variant = "full",
  idPrefix,
  className,
  onAdded,
  hideColorsBelow,
}: {
  hideColorsBelow?: "lg";
  product: Product;
  purchase: Purchase;
  tone?: "light" | "dark";
  variant?: "full" | "compact";
  idPrefix: string;
  className?: string;
  onAdded?: () => void;
}) {
  const router = useRouter();
  const add = useCart((s) => s.add);
  const setOpen = useCart((s) => s.setOpen);
  const openGuide = useUi((s) => s.openSizeGuide);
  const fav = useFavorites((s) => s.slugs.includes(product.slug));
  const toggleFav = useFavorites((s) => s.toggle);
  const hydrated = useHydrated();
  const [added, setAdded] = useState(false);
  const [needSize, setNeedSize] = useState(false);
  const { color, size, qty } = purchase;
  const available = size ? (color.stock[size] ?? 0) > 0 : true;

  const commit = () => {
    if (!size) {
      setNeedSize(true);
      return false;
    }
    add(
      {
        slug: product.slug,
        name: product.name,
        colorId: color.id,
        colorName: color.name,
        size,
        price: product.price,
        image: color.media[0],
        hex: color.hex,
      },
      qty,
    );
    return true;
  };

  const onAdd = () => {
    if (!commit()) return;
    setAdded(true);
    onAdded?.();
    setTimeout(() => setAdded(false), 1800);
    setTimeout(() => setOpen(true), 650);
  };

  const onQuickBuy = () => {
    if (!commit()) return;
    onAdded?.();
    router.push("/checkout");
  };

  const dark = tone === "dark";
  return (
    <div className={cn("flex flex-col gap-7", className)}>
      <div className={hideColorsBelow ? "hidden lg:block" : undefined}>
        <ColorSwatches colors={product.colors} value={color.id} onChange={purchase.changeColor} tone={tone} idPrefix={idPrefix} />
      </div>
      <div>
        <SizeSelector
          sizes={product.sizes}
          stock={color.stock}
          value={size}
          onChange={(s) => {
            purchase.setSize(s);
            setNeedSize(false);
          }}
          onGuide={product.sizeChart !== "one-size" ? () => openGuide(product.sizeChart) : undefined}
          tone={tone}
          idPrefix={idPrefix}
        />
        <AnimatePresence>
          {needSize && !size && (
            <motion.p
              initial={{ opacity: 0, y: -4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className={cn("mt-1 text-[13px]", dark ? "text-sand" : "text-olive")}
              role="alert"
            >
              Elegí un talle para continuar.
            </motion.p>
          )}
        </AnimatePresence>
      </div>

      <div className="flex gap-2">
        <QuantityStepper value={qty} onChange={purchase.setQty} tone={tone} />
        <button
          type="button"
          onClick={onAdd}
          disabled={!available}
          data-testid={`${idPrefix}-add`}
          className={cn(
            "group relative flex h-12 flex-1 items-center justify-center overflow-hidden text-[13px] font-medium tracking-[0.06em] transition-[background-color,transform] duration-300 active:scale-[0.985] disabled:opacity-40",
            dark ? "bg-bone text-carbon" : "bg-carbon text-bone",
          )}
        >
          <AnimatePresence mode="wait" initial={false}>
            {added ? (
              <motion.span key="ok" className="flex items-center gap-2" initial={{ y: 18, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: -18, opacity: 0 }}>
                <Check size={16} strokeWidth={1.6} /> Agregado
              </motion.span>
            ) : (
              <motion.span key="add" className="flex items-center gap-2" initial={{ y: 18, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: -18, opacity: 0 }}>
                <Plus size={15} strokeWidth={1.6} className="transition-transform duration-500 group-hover:rotate-90" />
                <span className="whitespace-nowrap">
                  Agregar<span className="hidden xl:inline"> — {money(product.price * qty)}</span>
                </span>
              </motion.span>
            )}
          </AnimatePresence>
        </button>
        <button
          type="button"
          onClick={() => toggleFav(product.slug)}
          aria-pressed={hydrated && fav}
          aria-label={hydrated && fav ? "Quitar de favoritos" : "Agregar a favoritos"}
          data-testid={`${idPrefix}-fav`}
          className={cn("flex h-12 w-12 items-center justify-center border transition-colors", dark ? "border-bone/25" : "border-carbon/15")}
        >
          <motion.span key={String(hydrated && fav)} initial={{ scale: 0.6 }} animate={{ scale: 1 }} transition={{ type: "spring", stiffness: 500, damping: 18 }}>
            <Heart size={17} strokeWidth={1.4} fill={hydrated && fav ? "currentColor" : "none"} />
          </motion.span>
        </button>
      </div>

      <button
        type="button"
        onClick={onQuickBuy}
        data-testid={`${idPrefix}-quick`}
        className={cn("label -mt-3 self-start py-1 link-draw", dark ? "text-bone/80" : "text-ink-soft")}
      >
        Compra rápida → checkout
      </button>

      <p className={cn("text-[12px]", dark ? "text-bone/55" : "text-ink-soft")}>
        {commerce.installments} cuotas sin interés de {money(Math.round(product.price / commerce.installments))} · Envío gratis desde{" "}
        {money(commerce.freeShippingFrom)} · Cambios sin cargo por 30 días
      </p>

      {variant === "full" && <ProductDetails product={product} tone={tone} />}
    </div>
  );
}

export function ProductDetails({ product, tone = "light" }: { product: Product; tone?: "light" | "dark" }) {
  const items = [
    { t: "Detalles del producto", c: <p>{product.description}</p> },
    { t: "Materiales", c: <p>{product.material}</p> },
    { t: "Calce", c: <p>{product.fit}</p> },
    {
      t: "Cuidados",
      c: (
        <ul className="list-inside list-disc space-y-1">
          {product.care.map((x) => (
            <li key={x}>{x}</li>
          ))}
        </ul>
      ),
    },
    {
      t: "Envíos y cambios",
      c: (
        <ul className="space-y-1">
          {commerce.shippingOptions.map((o) => (
            <li key={o.id}>
              {o.label} — {o.price ? money(o.price) : "sin cargo"}
            </li>
          ))}
          <li>Envío gratis en compras desde {money(commerce.freeShippingFrom)}.</li>
        </ul>
      ),
    },
  ];
  return (
    <div className={cn("border-t", tone === "dark" ? "border-bone/15" : "border-line")}>
      {items.map((it, i) => (
        <details key={it.t} className={cn("group border-b", tone === "dark" ? "border-bone/15" : "border-line")} open={i === 0}>
          <summary className="label flex cursor-pointer list-none items-center justify-between py-4 [&::-webkit-details-marker]:hidden">
            {it.t}
            <Plus size={14} strokeWidth={1.4} className="transition-transform duration-300 group-open:rotate-45" />
          </summary>
          <div className={cn("pb-5 text-[14px] leading-relaxed", tone === "dark" ? "text-bone/75" : "text-ink-soft")}>{it.c}</div>
        </details>
      ))}
    </div>
  );
}
