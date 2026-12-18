"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { Heart, Plus } from "lucide-react";
import { media } from "@/config/media";
import type { Product } from "@/lib/types";
import { cn, money } from "@/lib/format";
import { useFavorites } from "@/store/favorites";
import { useUi } from "@/store/ui";
import { useCanHover, useHydrated } from "@/hooks/useMedia";
import { ProductImage } from "./ProductImage";

export function availability(p: Product) {
  const total = p.colors.reduce((n, c) => n + Object.values(c.stock).reduce((a, b) => a + (b ?? 0), 0), 0);
  if (total === 0) return { label: "Agotado", soldOut: true };
  if (total < 12) return { label: "Últimas unidades", soldOut: false };
  return { label: "", soldOut: false };
}

/**
 * Catalog card. Pointer devices: hover swaps to the secondary image, or a
 * short muted clip when the product has video (loaded only on hover).
 * Touch devices: swipeable image strip with position dots.
 */
export function ProductCard({ product, priority = false, index = 0 }: { product: Product; priority?: boolean; index?: number }) {
  const canHover = useCanHover();
  const hydrated = useHydrated();
  const fav = useFavorites((s) => s.slugs.includes(product.slug));
  const toggleFav = useFavorites((s) => s.toggle);
  const quickBuy = useUi((s) => s.setQuickBuy);
  const [colorId, setColorId] = useState(product.colors[0].id);
  const [hover, setHover] = useState(false);
  const [slide, setSlide] = useState(0);
  const videoRef = useRef<HTMLVideoElement>(null);
  const color = product.colors.find((c) => c.id === colorId) ?? product.colors[0];
  const imgs = color.media;
  const avail = availability(product);
  // the clip only shows filmed colours; a photographed-only colour keeps its photos
  const clip = product.videoKey && color.mode !== "still" ? media[product.videoKey].srcMobile : undefined;
  const href = `/product/${product.slug}?color=${color.id}`;

  const [clipArmed, setClipArmed] = useState(false);
  const onEnter = () => {
    setHover(true);
    setClipArmed(true);
  };
  const onLeave = () => setHover(false);

  useEffect(() => {
    const v = videoRef.current;
    if (!v) return;
    if (hover) v.play().catch(() => {});
    else v.pause();
  }, [hover, clipArmed]);

  return (
    <article className="group relative" data-testid="product-card" data-slug={product.slug}>
      <div
        className="relative aspect-[4/5] overflow-hidden bg-stone"
        onPointerEnter={canHover ? onEnter : undefined}
        onPointerLeave={canHover ? onLeave : undefined}
      >
        {canHover || !hydrated ? (
          <Link href={href} className="absolute inset-0" aria-label={`${product.name}, ${color.name}`}>
            <ProductImage media={imgs[0]} color={color.hex} priority={priority} className="transition-transform duration-[1.2s] ease-[var(--ease-out-expo)] group-hover:scale-[1.03]" />
            {imgs[1] && !clip && (
              <div className={cn("absolute inset-0 transition-opacity duration-700", hover ? "opacity-100" : "opacity-0")}>
                <ProductImage media={imgs[1]} color={color.hex} />
              </div>
            )}
            {clip && (
              <video
                ref={videoRef}
                src={clipArmed ? clip : undefined}
                muted
                loop
                playsInline
                preload="none"
                aria-hidden="true"
                className={cn("absolute inset-0 h-full w-full object-cover transition-opacity duration-700", hover ? "opacity-100" : "opacity-0")}
              />
            )}
          </Link>
        ) : (
          <div
            className="flex h-full snap-x snap-mandatory overflow-x-auto no-scrollbar"
            onScroll={(e) => {
              const el = e.currentTarget;
              setSlide(Math.round(el.scrollLeft / el.clientWidth));
            }}
          >
            {imgs.map((m, i) => (
              <Link key={i} href={href} className="relative h-full w-full shrink-0 snap-center" aria-label={i === 0 ? `${product.name}, ${color.name}` : undefined} tabIndex={i === 0 ? 0 : -1}>
                <ProductImage media={m} color={color.hex} priority={priority && i === 0} sizes="50vw" />
              </Link>
            ))}
          </div>
        )}

        {!canHover && hydrated && imgs.length > 1 && (
          <div className="pointer-events-none absolute bottom-2.5 left-0 right-0 flex justify-center gap-1" aria-hidden>
            {imgs.map((_, i) => (
              <span key={i} className={cn("h-[3px] rounded-full bg-carbon transition-all", i === slide ? "w-4 opacity-80" : "w-1.5 opacity-25")} />
            ))}
          </div>
        )}

        <div className="pointer-events-none absolute left-2.5 top-2.5 flex flex-wrap gap-1">
          {(avail.label ? [avail.label] : product.tags.slice(0, 1)).map((t) => (
            <span key={t} className="label bg-bone/90 px-1.5 py-1 text-[9px]">{t}</span>
          ))}
        </div>

        <button
          type="button"
          onClick={() => toggleFav(product.slug)}
          aria-pressed={hydrated && fav}
          aria-label={hydrated && fav ? `Quitar ${product.name} de favoritos` : `Agregar ${product.name} a favoritos`}
          className="absolute right-1.5 top-1.5 p-2"
          data-testid="card-fav"
        >
          <Heart size={16} strokeWidth={1.4} fill={hydrated && fav ? "currentColor" : "none"} />
        </button>

        <button
          type="button"
          onClick={() => quickBuy(product.slug)}
          disabled={avail.soldOut}
          className={cn(
            "absolute bottom-2.5 right-2.5 flex h-9 items-center gap-1.5 bg-bone px-3 text-[12px] transition-all duration-500 ease-[var(--ease-out-expo)] disabled:hidden",
            canHover ? "translate-y-3 opacity-0 group-focus-within:translate-y-0 group-focus-within:opacity-100 group-hover:translate-y-0 group-hover:opacity-100" : "w-9 justify-center px-0",
          )}
          aria-label={`Compra rápida: ${product.name}`}
          data-testid="card-quick"
        >
          <Plus size={14} strokeWidth={1.6} />
          {canHover && <span>Compra rápida</span>}
        </button>
      </div>

      <div className="mt-3 flex flex-col gap-1 sm:flex-row sm:items-start sm:justify-between sm:gap-3">
        <div className="min-w-0">
          <h3 className="truncate text-[14px] font-medium">
            <Link href={href}>{product.name}</Link>
          </h3>
          <p className="label mt-1 text-ink-soft">
            {String(index + 1).padStart(2, "0")} · {product.colors.length} {product.colors.length === 1 ? "color" : "colores"}
          </p>
        </div>
        <p className="shrink-0 text-[14px] tabular-nums sm:order-none" data-price>{money(product.price)}</p>
      </div>
      <div className="mt-2.5 flex gap-1.5" role="radiogroup" aria-label={`Colores de ${product.name}`}>
        {product.colors.slice(0, 6).map((c) => (
          <button
            key={c.id}
            type="button"
            role="radio"
            aria-checked={c.id === colorId}
            aria-label={c.name}
            onClick={() => {
              setColorId(c.id);
              setSlide(0);
            }}
            className={cn("h-3.5 w-3.5 rounded-full outline-offset-2 transition-transform hover:scale-110", c.id === colorId && "ring-1 ring-carbon ring-offset-2 ring-offset-bone")}
            style={{ background: c.hex, boxShadow: "inset 0 0 0 1px rgba(23,23,23,0.12)" }}
          />
        ))}
        {product.colors.length > 6 && <span className="label text-ink-soft">+{product.colors.length - 6}</span>}
      </div>
    </article>
  );
}
