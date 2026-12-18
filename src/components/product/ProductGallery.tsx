"use client";
import { useState } from "react";
import { media } from "@/config/media";
import type { ColorVariant, Product } from "@/lib/types";
import { cn } from "@/lib/format";
import { ProductImage } from "./ProductImage";
import { VideoColorSelector } from "../media/VideoColorSelector";
import { SmartVideo } from "../media/SmartVideo";

/**
 * Multimedia gallery. Desktop: editorial vertical stack (video first).
 * Mobile: swipeable strip with a counter. Media follows the selected colour.
 */
export function ProductGallery({ product, color }: { product: Product; color: ColorVariant }) {
  const [slide, setSlide] = useState(0);
  const items: { key: string; node: React.ReactNode; aspect?: number }[] = [];

  if (product.videoKey === "tee") {
    items.push({ key: "video", aspect: media.tee.aspect, node: <VideoColorSelector colors={product.colors} selected={color} className="h-full w-full" /> });
  } else if (product.videoKey && color.mode !== "still") {
    // photographed-only colours skip the film (it shows another colour)
    const source = media[product.videoKey];
    items.push({
      key: "video",
      aspect: source.aspect,
      node: (
        <div className="relative h-full w-full">
          <SmartVideo source={source} label={`${product.name} en movimiento`} />
          {color.mode === "pending" && (
            <p className="label absolute inset-x-3 bottom-3 bg-carbon/80 p-3 text-bone">
              Video en negro · la variante {color.name.toLowerCase()} aún no fue filmada
            </p>
          )}
        </div>
      ),
    });
  }
  color.media.forEach((m, i) => {
    items.push({
      key: `${color.id}-${i}`,
      node: <ProductImage media={m} color={color.hex} priority={i === 0 && !product.videoKey} sizes="(max-width: 768px) 100vw, 55vw" />,
    });
  });

  return (
    <div>
      {/* mobile strip */}
      <div className="relative lg:hidden">
        <div
          className="flex snap-x snap-mandatory overflow-x-auto no-scrollbar"
          onScroll={(e) => setSlide(Math.round(e.currentTarget.scrollLeft / e.currentTarget.clientWidth))}
          aria-label="Galería del producto"
          tabIndex={0}
        >
          {items.map((it) => (
            <div key={it.key} className="relative w-full shrink-0 snap-center bg-stone" style={{ aspectRatio: it.aspect ?? 4 / 5 }}>
              {it.node}
            </div>
          ))}
        </div>
        <span className="label absolute right-3 top-3 bg-bone/90 px-2 py-1 tabular-nums" aria-live="polite">
          {slide + 1} / {items.length}
        </span>
      </div>

      {/* desktop stack */}
      <div className="hidden gap-3 lg:grid lg:grid-cols-2">
        {items.map((it, i) => (
          <div
            key={it.key}
            className={cn("relative overflow-hidden bg-stone", i === 0 || items.length === 2 ? "col-span-2" : "col-span-1")}
            style={{ aspectRatio: i === 0 ? (it.aspect ?? 4 / 5) : 4 / 5 }}
          >
            {it.node}
          </div>
        ))}
      </div>
    </div>
  );
}
