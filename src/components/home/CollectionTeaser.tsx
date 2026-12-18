import Link from "next/link";
import { products } from "@/config/catalog";
import { ProductCard } from "../product/ProductCard";
import { RevealText } from "../ui/Reveal";

export function CollectionTeaser() {
  const picks = ["essential-zip-polo", "urban-structure-jacket", "relaxed-chino", "structure-hoodie"]
    .map((s) => products.find((p) => p.slug === s)!)
    .filter(Boolean);
  return (
    <section data-nav="light" className="bg-bone" aria-labelledby="teaser-title">
      <div className="mx-auto max-w-[1800px] px-5 py-24 md:px-10 md:py-36">
        <div className="mb-12 flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div id="teaser-title"><RevealText as="h2" text={["Colección", "Studio 01"]} className="text-[2.8rem] font-medium leading-[0.92] tracking-[-0.045em] md:text-[5.4rem]" /></div>
          <Link href="/shop" className="label link-draw self-start md:self-auto">
            Ver las {products.length} piezas →
          </Link>
        </div>
        <div className="grid grid-cols-2 gap-x-3 gap-y-10 md:grid-cols-4 md:gap-x-5">
          {picks.map((p, i) => (
            <ProductCard key={p.slug} product={p} index={i} />
          ))}
        </div>
      </div>
    </section>
  );
}
