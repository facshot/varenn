"use client";
import Link from "next/link";
import { content } from "@/config/content";
import { getProduct } from "@/config/catalog";
import { money } from "@/lib/format";
import { VideoColorSelector } from "../media/VideoColorSelector";
import { PurchasePanel, usePurchase } from "../product/PurchasePanel";
import { ColorSwatches } from "../product/VariantSelector";
import { RevealText, Reveal, MaskReveal } from "../ui/Reveal";

/**
 * T-shirt hero product. Desktop: sticky video (left) + configurator (right).
 * Mobile: video first, controls below, with swatches reachable by thumb.
 */
export function ProductVideoShowcase({ slug = "essential-zip-polo" }: { slug?: string }) {
  const product = getProduct(slug)!;
  const purchase = usePurchase(product);
  const c = content.tee;
  const filmed = product.colors.filter((x) => x.mode === "segment").length;
  const dyed = product.colors.filter((x) => x.mode === "recolor").length;

  return (
    <section id="remeras" data-nav="light" className="relative bg-bone" aria-labelledby="tee-title">
      <div className="mx-auto max-w-[1800px] px-5 pb-20 pt-24 lg:px-10 lg:pb-32 lg:pt-36">
        <div className="mb-12 grid gap-6 lg:mb-20 lg:grid-cols-12">
          <p className="label text-ink-soft lg:col-span-3">
            {c.index} / {c.kicker}
          </p>
          <RevealText
            as="h2"
            text={c.title}
            className="text-[2.6rem] font-medium leading-[0.95] tracking-[-0.045em] lg:col-span-8 lg:col-start-5 lg:text-[5.4rem]"
          />
        </div>

        <div className="grid gap-10 lg:grid-cols-12 lg:gap-12">
          <div className="lg:col-span-7">
            <div className="mx-auto max-w-[560px] lg:sticky lg:top-20 lg:max-w-none">
              <MaskReveal>
                <VideoColorSelector colors={product.colors} selected={purchase.color} className="w-full" />
              </MaskReveal>
              {/* touch: colours right under the garment, so the change is seen while choosing */}
              <div className="mt-5 lg:hidden">
                <ColorSwatches colors={product.colors} value={purchase.color.id} onChange={purchase.changeColor} idPrefix="tee-m" />
              </div>
            </div>
          </div>

          <div className="mx-auto w-full max-w-[560px] lg:col-span-5 lg:col-start-8 lg:max-w-none lg:pt-6">
            <Reveal>
              <div className="flex items-baseline justify-between gap-4 border-b border-carbon pb-5">
                <h3 id="tee-title" className="text-[1.75rem] font-medium tracking-[-0.03em] lg:text-[2.1rem]">
                  {product.name}
                </h3>
                <span className="text-lg tabular-nums" data-testid="tee-price">{money(product.price)}</span>
              </div>
              <p className="mt-5 text-[15px] leading-relaxed text-ink-soft">{product.description}</p>
              <p className="label mt-4 text-ink-soft">{product.material.split(".")[0]}</p>
            </Reveal>

            <Reveal className="mt-10" delay={0.1}>
              <PurchasePanel product={product} purchase={purchase} idPrefix="tee" hideColorsBelow="lg" />
            </Reveal>

            <Reveal className="mt-10 border-l border-olive pl-5" delay={0.15}>
              <p className="label text-olive">Cómo funciona el color</p>
              <p className="mt-2 text-[13px] leading-relaxed text-ink-soft">{c.note}</p>
              <p className="label mt-3 text-ink-soft">
                {filmed} filmados · {dyed} recoloreados en tiempo real{" "}
                <span className="ml-1 inline-block h-1.5 w-1.5 rounded-full bg-olive align-middle" aria-hidden /> = recolor
              </p>
            </Reveal>

            <Link href={`/product/${product.slug}`} className="label mt-8 inline-block link-draw">
              Ver ficha completa →
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
