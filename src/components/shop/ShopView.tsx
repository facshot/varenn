"use client";
import { useMemo, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import { SlidersHorizontal, X } from "lucide-react";
import { categories, colorFamilies, products } from "@/config/catalog";
import type { CategoryId, Size } from "@/lib/types";
import { cn, money } from "@/lib/format";
import { useFavorites } from "@/store/favorites";
import { useHydrated, useIsMobile } from "@/hooks/useMedia";
import { ProductCard } from "../product/ProductCard";
import { Dialog } from "../ui/Dialog";

type Sort = "new" | "price-asc" | "price-desc";
const SIZES: Size[] = ["XS", "S", "M", "L", "XL", "XXL", "U"];
const PRICE_MAX = Math.ceil(Math.max(...products.map((p) => p.price)) / 10000) * 10000;

/** Catalog with URL-synced filters (category, colour, size, price, favourites) and sorting. */
export function ShopView() {
  const params = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();
  const isMobile = useIsMobile();
  const hydrated = useHydrated();
  const favs = useFavorites((s) => s.slugs);
  const [panel, setPanel] = useState(false);

  const cat = (params.get("c") as CategoryId | null) ?? null;
  const colors = params.get("color")?.split(",").filter(Boolean) ?? [];
  const sizes = (params.get("size")?.split(",").filter(Boolean) ?? []) as Size[];
  const maxPrice = Number(params.get("max")) || PRICE_MAX;
  const sort = (params.get("sort") as Sort) || "new";
  const onlyFav = params.get("fav") === "1";

  const set = (patch: Record<string, string | null>) => {
    const next = new URLSearchParams(params.toString());
    for (const [k, v] of Object.entries(patch)) {
      if (v) next.set(k, v);
      else next.delete(k);
    }
    const qs = next.toString();
    router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
  };
  const toggleIn = (key: string, list: string[], v: string) =>
    set({ [key]: (list.includes(v) ? list.filter((x) => x !== v) : [...list, v]).join(",") || null });

  const list = useMemo(() => {
    const out = products.filter((p) => {
      if (cat && p.category !== cat) return false;
      if (colors.length && !p.colors.some((c) => colors.includes(c.id))) return false;
      if (sizes.length && !p.colors.some((c) => sizes.some((s) => (c.stock[s] ?? 0) > 0))) return false;
      if (p.price > maxPrice) return false;
      if (onlyFav && hydrated && !favs.includes(p.slug)) return false;
      return true;
    });
    out.sort((a, b) =>
      sort === "price-asc" ? a.price - b.price : sort === "price-desc" ? b.price - a.price : b.releasedAt.localeCompare(a.releasedAt),
    );
    return out;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [params, favs, hydrated]);

  const chips = [
    ...colors.map((c) => ({ label: colorFamilies[c]?.name ?? c, clear: () => toggleIn("color", colors, c) })),
    ...sizes.map((s) => ({ label: `Talle ${s === "U" ? "único" : s}`, clear: () => toggleIn("size", sizes, s) })),
    ...(maxPrice < PRICE_MAX ? [{ label: `Hasta ${money(maxPrice)}`, clear: () => set({ max: null }) }] : []),
    ...(onlyFav ? [{ label: "Favoritos", clear: () => set({ fav: null }) }] : []),
  ];

  return (
    <div data-nav="light" className="mx-auto min-h-dvh max-w-[1800px] px-5 pb-24 pt-28 md:px-10 md:pt-40">
      <header className="grid gap-6 md:grid-cols-12 md:items-end">
        <h1 className="text-[3.2rem] font-medium leading-[0.9] tracking-[-0.05em] md:col-span-7 md:text-[7rem]">
          {cat ? categories.find((c) => c.id === cat)?.label : onlyFav ? "Favoritos" : "Colección"}
        </h1>
        <p className="max-w-sm text-[14px] leading-relaxed text-ink-soft md:col-span-4 md:col-start-9">
          Studio 01 — piezas de producción limitada. Los productos con fotografía provienen de la campaña; el resto usa ilustraciones provisionales.
        </p>
      </header>

      <div className="sticky top-0 z-30 -mx-5 mt-12 border-b border-line bg-bone/90 px-5 backdrop-blur-md md:-mx-10 md:px-10">
        <div className="flex items-center justify-between gap-4 py-3">
          <nav aria-label="Categorías" className="flex gap-1 overflow-x-auto no-scrollbar">
            {[{ id: null, label: "Todo" }, ...categories].map((c) => {
              const active = cat === c.id;
              return (
                <button
                  key={c.label}
                  onClick={() => set({ c: c.id })}
                  aria-pressed={active}
                  data-testid={`cat-${c.id ?? "all"}`}
                  className={cn("label relative shrink-0 px-3 py-2 transition-colors", active ? "text-carbon" : "text-ink-soft hover:text-carbon")}
                >
                  {c.label}
                  {active && <motion.span layoutId="cat-underline" className="absolute inset-x-3 bottom-1 h-px bg-carbon" />}
                </button>
              );
            })}
          </nav>
          <div className="flex shrink-0 items-center gap-2">
            <label className="sr-only" htmlFor="sort">Ordenar</label>
            <select
              id="sort"
              value={sort}
              onChange={(e) => set({ sort: e.target.value === "new" ? null : e.target.value })}
              className="label hidden cursor-pointer bg-transparent py-2 outline-none md:block"
              data-testid="sort"
            >
              <option value="new">Novedades</option>
              <option value="price-asc">Precio: menor a mayor</option>
              <option value="price-desc">Precio: mayor a menor</option>
            </select>
            <button onClick={() => setPanel(true)} className="label flex items-center gap-2 border border-carbon/15 px-3 py-2" data-testid="open-filters">
              <SlidersHorizontal size={13} strokeWidth={1.4} /> Filtrar{chips.length ? ` (${chips.length})` : ""}
            </button>
          </div>
        </div>
        {chips.length > 0 && (
          <div className="flex flex-wrap gap-2 pb-3">
            {chips.map((ch) => (
              <button key={ch.label} onClick={ch.clear} className="label flex items-center gap-1.5 bg-stone px-2.5 py-1.5">
                {ch.label} <X size={11} />
              </button>
            ))}
            <button onClick={() => router.replace(cat ? `${pathname}?c=${cat}` : pathname, { scroll: false })} className="label px-2 py-1.5 link-draw">
              Limpiar
            </button>
          </div>
        )}
      </div>

      <p className="label mt-6 text-ink-soft" aria-live="polite" data-testid="result-count">
        {list.length} {list.length === 1 ? "pieza" : "piezas"}
      </p>

      <motion.div layout className="mt-6 grid grid-cols-2 gap-x-3 gap-y-12 md:grid-cols-3 md:gap-x-5 lg:grid-cols-4">
        <AnimatePresence mode="popLayout">
          {list.map((p, i) => (
            <motion.div
              key={p.slug}
              layout
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.97 }}
              transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1], delay: Math.min(i, 8) * 0.03 }}
            >
              <ProductCard product={p} index={i} priority={i < 4} />
            </motion.div>
          ))}
        </AnimatePresence>
      </motion.div>
      {list.length === 0 && (
        <div className="py-24 text-center">
          <p className="font-serif text-3xl italic">Nada coincide con esos filtros.</p>
          <button onClick={() => router.replace(pathname, { scroll: false })} className="label mt-6 border border-carbon px-5 py-3">
            Ver todo
          </button>
        </div>
      )}

      <Dialog open={panel} onClose={() => setPanel(false)} title="Filtros" side={isMobile ? "bottom" : "right"} testId="filters">
        <div className="flex-1 space-y-10 overflow-y-auto p-5 md:p-7">
          <fieldset className="md:hidden">
            <legend className="label mb-3">Ordenar</legend>
            <div className="flex flex-wrap gap-2">
              {(["new", "price-asc", "price-desc"] as Sort[]).map((s) => (
                <button key={s} onClick={() => set({ sort: s === "new" ? null : s })} aria-pressed={sort === s} className={cn("label border px-3 py-2", sort === s ? "border-carbon bg-carbon text-bone" : "border-carbon/15")}>
                  {s === "new" ? "Novedades" : s === "price-asc" ? "Precio ↑" : "Precio ↓"}
                </button>
              ))}
            </div>
          </fieldset>
          <fieldset>
            <legend className="label mb-3">Color</legend>
            <div className="grid grid-cols-2 gap-2">
              {Object.entries(colorFamilies).map(([id, c]) => (
                <button key={id} onClick={() => toggleIn("color", colors, id)} aria-pressed={colors.includes(id)} data-testid={`filter-color-${id}`} className={cn("flex items-center gap-2.5 border px-3 py-2.5 text-left text-[13px]", colors.includes(id) ? "border-carbon" : "border-carbon/10")}>
                  <span className="h-4 w-4 rounded-full" style={{ background: c.hex, boxShadow: "inset 0 0 0 1px rgba(23,23,23,.15)" }} />
                  {c.name}
                </button>
              ))}
            </div>
          </fieldset>
          <fieldset>
            <legend className="label mb-3">Talle disponible</legend>
            <div className="grid grid-cols-4 gap-2">
              {SIZES.map((s) => (
                <button key={s} onClick={() => toggleIn("size", sizes, s)} aria-pressed={sizes.includes(s)} data-testid={`filter-size-${s}`} className={cn("h-10 border text-[13px]", sizes.includes(s) ? "border-carbon bg-carbon text-bone" : "border-carbon/15")}>
                  {s === "U" ? "Único" : s}
                </button>
              ))}
            </div>
          </fieldset>
          <fieldset>
            <legend className="label mb-3 flex w-full justify-between">
              <span>Precio máximo</span>
              <span className="tabular-nums text-ink-soft">{money(maxPrice)}</span>
            </legend>
            <input
              type="range"
              min={15000}
              max={PRICE_MAX}
              step={5000}
              value={maxPrice}
              onChange={(e) => set({ max: Number(e.target.value) >= PRICE_MAX ? null : e.target.value })}
              className="w-full accent-carbon"
              aria-label="Precio máximo"
              data-testid="filter-price"
            />
          </fieldset>
          <label className="flex items-center gap-3 text-[14px]">
            <input type="checkbox" checked={onlyFav} onChange={(e) => set({ fav: e.target.checked ? "1" : null })} className="h-4 w-4 accent-carbon" />
            Solo favoritos
          </label>
        </div>
        <div className="border-t border-line p-5 md:p-7">
          <button onClick={() => setPanel(false)} className="flex h-12 w-full items-center justify-center bg-carbon text-[13px] tracking-[0.06em] text-bone" data-testid="apply-filters">
            Ver {list.length} {list.length === 1 ? "pieza" : "piezas"}
          </button>
        </div>
      </Dialog>
    </div>
  );
}
