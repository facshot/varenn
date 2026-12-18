"use client";
import Link from "next/link";
import Image from "next/image";
import { useRef } from "react";
import { ArrowDownRight } from "lucide-react";
import { brand } from "@/config/brand";
import { media } from "@/config/media";
import { gsap, useGSAP } from "@/lib/gsap";
import { SmartVideo } from "../media/SmartVideo";

/**
 * Full-viewport opening. On portrait screens the campaign video fills the
 * screen (cover, never stretched). On landscape screens the vertical video
 * stands as a central column over a blurred ambient plate of its own poster,
 * so nothing is cropped into an unreadable band.
 */
export function CinematicHero() {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const tl = gsap.timeline({ defaults: { ease: "expo.out" } });
        tl.from("[data-hero-video]", { clipPath: "inset(18% 22% 18% 22%)", scale: 1.08, duration: 1.8, ease: "expo.inOut" })
          .from("[data-hero-word]", { yPercent: 115, duration: 1.3, stagger: 0.08 }, "-=0.9")
          .from("[data-hero-fade]", { opacity: 0, y: 14, duration: 1, stagger: 0.07 }, "-=0.9");

        // exit: the video recedes, the title drifts faster than the page
        gsap.to("[data-hero-video]", {
          scale: 0.92,
          ease: "none",
          scrollTrigger: { trigger: root.current, start: "top top", end: "bottom top", scrub: true },
        });
        gsap.to("[data-hero-title]", {
          yPercent: -35,
          ease: "none",
          scrollTrigger: { trigger: root.current, start: "top top", end: "bottom top", scrub: true },
        });
        gsap.to("[data-hero-shade]", {
          opacity: 0.65,
          ease: "none",
          scrollTrigger: { trigger: root.current, start: "top top", end: "bottom top", scrub: true },
        });
      });
      return () => mm.revert();
    },
    { scope: root },
  );

  return (
    <section ref={root} data-nav="dark" className="relative h-[100svh] min-h-[560px] overflow-hidden bg-carbon text-bone" aria-label="Presentación de la colección">
      {/* ambient plate (landscape) — static, costs no video decode */}
      <div className="absolute inset-0 hidden landscape:block" aria-hidden>
        <Image src={media.hero.poster} alt="" fill preload sizes="100vw" className="scale-125 object-cover opacity-50 blur-3xl" />
      </div>

      <div className="absolute inset-0 flex justify-center">
        <div
          data-hero-video
          className="relative h-full w-full will-change-transform landscape:aspect-[var(--a)] landscape:w-auto"
          style={{ ["--a" as string]: String(media.hero.aspect) }}
        >
          <SmartVideo source={media.hero} eager label="Modelo caminando con la campera Urban Structure" playbackRate={0.85} />
        </div>
      </div>
      <div className="absolute inset-0 bg-gradient-to-b from-carbon/45 via-carbon/5 to-carbon/70" aria-hidden />
      <div data-hero-shade className="absolute inset-0 bg-carbon opacity-0" aria-hidden />

      <div className="relative z-10 mx-auto flex h-full max-w-[1800px] flex-col justify-between px-5 pb-6 pt-24 md:px-10 md:pb-9 md:pt-32">
        <div className="label flex justify-between" data-hero-fade>
          <span>
            {brand.name} — {brand.studio}
          </span>
          <span className="hidden md:inline">
            {brand.city} · {brand.season}
          </span>
        </div>

        <div>
          <h1
            data-hero-title
            className="text-[18.5vw] font-medium uppercase md:text-[length:var(--text-display)]"
            style={{ lineHeight: 0.86, letterSpacing: "-0.045em" }}
          >
            {brand.heroTitle.map((w, i) => (
              <span key={w} className={`block overflow-hidden ${i === 1 ? "md:pl-[18vw]" : ""} ${i === 2 ? "md:text-right" : ""}`}>
                <span data-hero-word className="inline-block">
                  {i === 1 ? <em className="font-serif font-normal normal-case italic tracking-[-0.02em]">{w.toLowerCase()}</em> : w}
                </span>
              </span>
            ))}
          </h1>

          <div className="mt-8 grid items-end gap-6 md:mt-10 md:grid-cols-12">
            <p data-hero-fade className="max-w-xs text-[15px] leading-relaxed text-bone/85 md:col-span-4">
              {brand.heroCopy}
            </p>
            <div data-hero-fade className="md:col-span-4 md:col-start-5 md:flex md:justify-center">
              <Link
                href="/shop"
                className="group inline-flex items-center gap-3 border border-bone/60 px-6 py-3.5 text-[13px] tracking-[0.06em] backdrop-blur-sm transition-colors duration-500 hover:bg-bone hover:text-carbon"
              >
                Explorar la colección
                <ArrowDownRight size={16} strokeWidth={1.4} className="transition-transform duration-500 group-hover:-rotate-45" />
              </Link>
            </div>
            <div data-hero-fade className="label flex items-end justify-between md:col-span-4 md:justify-end md:gap-10">
              <span>
                Colección N°{brand.collectionNumber}
                <br />
                <span className="text-bone/60">{brand.season}</span>
              </span>
              <span className="flex flex-col items-center gap-2" aria-hidden>
                <span className="text-bone/60">Scroll</span>
                <span className="relative h-10 w-px overflow-hidden bg-bone/25">
                  <span className="absolute inset-x-0 top-0 h-1/2 bg-bone" style={{ animation: "scroll-cue 2s cubic-bezier(0.65,0,0.35,1) infinite" }} />
                </span>
              </span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
