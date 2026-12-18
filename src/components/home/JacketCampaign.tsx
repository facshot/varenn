"use client";
import Image from "next/image";
import Link from "next/link";
import { useRef } from "react";
import { AnimatePresence, motion } from "motion/react";
import { content } from "@/config/content";
import { media } from "@/config/media";
import { getProduct } from "@/config/catalog";
import { gsap, useGSAP } from "@/lib/gsap";
import { money } from "@/lib/format";
import { SmartVideo } from "../media/SmartVideo";
import { ProductImage } from "../product/ProductImage";
import { PurchasePanel, usePurchase } from "../product/PurchasePanel";

/**
 * Campaign section. The walking film runs full-bleed as the backdrop of the
 * whole stage; beside the copy, the same model stands still and changes
 * colour with a crossfade when a swatch is chosen (one pose, one frame per
 * colour — see media.jacket.colorStills).
 */
export function JacketCampaign({ slug = "urban-structure-jacket" }: { slug?: string }) {
  const product = getProduct(slug)!;
  const purchase = usePurchase(product);
  const root = useRef<HTMLElement>(null);
  const c = content.jacket;
  const still = media.jacket.colorStills[purchase.color.id];

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const st = { trigger: root.current, start: "top bottom", end: "bottom top", scrub: true };
        gsap.fromTo("[data-jk-word='0']", { xPercent: -12 }, { xPercent: 8, ease: "none", scrollTrigger: st });
        gsap.fromTo("[data-jk-word='1']", { xPercent: 10 }, { xPercent: -8, ease: "none", scrollTrigger: st });
        // the backdrop drifts slower than the page
        gsap.fromTo("[data-jk-bg]", { scale: 1.1 }, { scale: 1, ease: "none", scrollTrigger: st });
        gsap.from("[data-jk-still]", {
          clipPath: "inset(14% 10% 14% 10%)",
          duration: 1.6,
          ease: "expo.inOut",
          scrollTrigger: { trigger: "[data-jk-still]", start: "top 85%", once: true },
        });
        gsap.from("[data-jk-in]", {
          opacity: 0,
          y: 30,
          stagger: 0.08,
          duration: 1.1,
          ease: "expo.out",
          scrollTrigger: { trigger: "[data-jk-panel]", start: "top 85%", once: true },
        });
        gsap.utils.toArray<HTMLElement>("[data-jk-detail]").forEach((el, i) => {
          gsap.fromTo(el, { yPercent: 12 + i * 10 }, { yPercent: -10 - i * 8, ease: "none", scrollTrigger: { ...st, trigger: el } });
        });
      });
      return () => mm.revert();
    },
    { scope: root },
  );

  return (
    <section ref={root} id="camperas" data-nav="dark" className="relative overflow-clip bg-carbon text-bone" aria-labelledby="jk-title">
      {/* stage: the film is the backdrop of the whole block */}
      <div className="relative isolate overflow-clip">
        {/* the backdrop stays one viewport tall (sticky) so the film is never blown up to the block's full height */}
        <div className="absolute inset-0 -z-10" aria-hidden>
          <div className="sticky top-0 h-[100svh] overflow-hidden">
            <div data-jk-bg className="absolute inset-0 will-change-transform">
              <SmartVideo source={media.jacket} label="Campaña: modelo caminando por la ciudad con la Urban Structure Jacket" />
            </div>
            <div className="absolute inset-0 bg-carbon/45" />
            <div className="absolute inset-0 hidden bg-gradient-to-r from-carbon/10 via-carbon/20 to-carbon/85 lg:block" />
          </div>
          <div className="absolute inset-x-0 top-0 h-48 bg-gradient-to-b from-carbon to-transparent" />
          <div className="absolute inset-x-0 bottom-0 h-64 bg-gradient-to-t from-carbon to-transparent" />
        </div>

        <div className="mx-auto max-w-[1800px] px-5 pb-20 pt-24 lg:px-10 lg:pb-28 lg:pt-32">
          <div className="label flex justify-between text-bone/70">
            <span>
              {c.index} / {c.kicker}
            </span>
            <span className="hidden lg:inline">Campaña interactiva</span>
          </div>

          <h2
            id="jk-title"
            className="pointer-events-none relative mt-8 select-none font-medium leading-[0.8] tracking-[-0.06em] lg:mt-12"
            style={{ fontSize: "clamp(4rem, 15vw, 17rem)" }}
          >
            <span data-jk-word="0" className="block will-change-transform">{c.title[0]}</span>
            <span data-jk-word="1" className="block text-right text-transparent will-change-transform" style={{ WebkitTextStroke: "1px rgba(247,246,242,0.6)" }}>
              {c.title[1]}
            </span>
          </h2>

          <div className="relative mt-10 grid gap-12 lg:-mt-[8vw] lg:grid-cols-12 lg:gap-8">
            {/* the model, still, in the selected colour */}
            <figure className="lg:col-span-5 lg:col-start-2">
              <div
                data-jk-still
                className="relative mx-auto w-full overflow-hidden bg-stone shadow-[0_40px_120px_-30px_rgba(0,0,0,0.75)] lg:max-w-[min(100%,calc(82vh*0.672))]"
                style={{ aspectRatio: media.jacket.stillAspect }}
                data-testid="jk-still"
                data-color={purchase.color.id}
              >
                <AnimatePresence initial={false}>
                  <motion.div
                    key={purchase.color.id}
                    className="absolute inset-0"
                    initial={{ opacity: 0, scale: 1.025 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
                  >
                    {still ? (
                      <Image src={still.src} alt={still.alt} fill sizes="(max-width: 1024px) 100vw, 36vw" className="object-cover" />
                    ) : (
                      <ProductImage media={purchase.color.media[0]} color={purchase.color.hex} sizes="(max-width: 1024px) 100vw, 36vw" />
                    )}
                  </motion.div>
                </AnimatePresence>
              </div>
              <figcaption className="label mx-auto mt-4 flex justify-between text-bone/70 lg:max-w-[min(100%,calc(82vh*0.672))]" role="status">
                <span>Color {purchase.color.name}</span>
                <span className="text-bone/50">{still?.note ?? "Ilustración provisional"}</span>
              </figcaption>
            </figure>

            {/* editorial + integrated product sheet */}
            <div data-jk-panel className="lg:col-span-4 lg:col-start-8 lg:self-end">
              <p data-jk-in className="font-serif text-[1.9rem] italic leading-[1.1] lg:text-[2.3rem]">{c.lead}</p>
              <dl data-jk-in className="mt-8 divide-y divide-bone/15 border-y border-bone/15">
                {c.specs.map((s) => (
                  <div key={s.k} className="flex justify-between py-3 text-[13px]">
                    <dt className="label text-bone/60">{s.k}</dt>
                    <dd>{s.v}</dd>
                  </div>
                ))}
              </dl>
              <div data-jk-in className="mt-10 flex items-baseline justify-between">
                <h3 className="text-xl font-medium tracking-[-0.02em]">{product.name}</h3>
                <span className="tabular-nums">{money(product.price)}</span>
              </div>
              <div data-jk-in className="mt-6">
                <PurchasePanel product={product} purchase={purchase} tone="dark" variant="compact" idPrefix="jk" />
              </div>
              <Link data-jk-in href={`/product/${product.slug}?color=${purchase.color.id}`} className="label mt-8 inline-block link-draw">
                Ver ficha y materiales →
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* details, on solid ground */}
      <div className="mx-auto grid max-w-[1800px] items-end gap-10 px-5 pb-24 pt-4 lg:grid-cols-12 lg:gap-8 lg:px-10 lg:pb-36">
        <div className="flex gap-3 overflow-x-auto pb-2 no-scrollbar lg:col-span-6 lg:gap-8 lg:overflow-visible">
          {media.jacket.details.slice(0, 2).map((d) => (
            <figure key={d.src} data-jk-detail className="w-[58vw] shrink-0 lg:w-1/2 lg:shrink">
              <div className="relative aspect-[4/5] overflow-hidden">
                <Image src={d.src} alt={d.alt} fill sizes="(max-width: 768px) 58vw, 24vw" className="object-cover transition-transform duration-[1.6s] ease-[var(--ease-out-expo)] hover:scale-105" />
              </div>
              <figcaption className="label mt-3 text-bone/60">{d.caption}</figcaption>
            </figure>
          ))}
        </div>
        <p className="text-[2rem] font-medium leading-[1] tracking-[-0.04em] lg:col-span-5 lg:col-start-8 lg:text-[3.4rem]">
          La ciudad como estudio.
          <br />
          <span className="font-serif font-normal italic">El paso como pasarela.</span>
        </p>
      </div>
    </section>
  );
}
