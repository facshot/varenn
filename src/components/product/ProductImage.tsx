import Image from "next/image";
import type { ProductMedia } from "@/lib/types";
import { cn } from "@/lib/format";
import { GarmentArt } from "./GarmentArt";

/** Renders a catalog media item: optimised photo or provisional illustration. */
export function ProductImage({
  media,
  color,
  className,
  sizes = "(max-width: 768px) 50vw, 25vw",
  priority = false,
  // maps to next/image `preload` (Next 16 deprecates `priority`)
}: {
  media: ProductMedia;
  color: string;
  className?: string;
  sizes?: string;
  priority?: boolean;
}) {
  if (media.type === "image") {
    return (
      <Image
        src={media.src}
        alt={media.alt}
        fill
        sizes={sizes}
        preload={priority}
        className={cn("object-cover", className)}
      />
    );
  }
  return <GarmentArt kind={media.kind} color={color} view={media.view} title={media.alt} className={cn("absolute inset-0 h-full w-full", className)} />;
}
