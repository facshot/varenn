import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getProduct, products, relatedProducts } from "@/config/catalog";
import { ProductDetail } from "@/components/product/ProductDetail";
import { ProductCard } from "@/components/product/ProductCard";

export function generateStaticParams() {
  return products.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: PageProps<"/product/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const p = getProduct(slug);
  if (!p) return {};
  const img = p.colors[0].media.find((m) => m.type === "image");
  return { title: p.name, description: p.description, openGraph: img && img.type === "image" ? { images: [img.src] } : undefined };
}

export default async function ProductPage({ params }: PageProps<"/product/[slug]">) {
  const { slug } = await params;
  const product = getProduct(slug);
  if (!product) notFound();
  const related = relatedProducts(product);
  return (
    <>
      <ProductDetail slug={product.slug} />
      <section data-nav="light" className="mx-auto max-w-[1800px] px-5 pb-24 md:px-10 md:pb-36" aria-labelledby="related-title">
        <h2 id="related-title" className="mb-10 border-t border-carbon pt-5 text-[2rem] font-medium tracking-[-0.04em] md:text-[3rem]">
          También te puede gustar
        </h2>
        <div className="grid grid-cols-2 gap-x-3 gap-y-10 md:grid-cols-4 md:gap-x-5">
          {related.map((p, i) => (
            <ProductCard key={p.slug} product={p} index={i} />
          ))}
        </div>
      </section>
    </>
  );
}
