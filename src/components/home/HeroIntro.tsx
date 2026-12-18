import Link from "next/link";
import { ArrowDownRight } from "lucide-react";
import { brand } from "@/config/brand";

/**
 * Opening lettering of the home. Rendered by ScrollCinematic as its first
 * chapter: it sits over the first frame of the film and lifts away once the
 * visitor starts scrolling (and the model starts turning).
 * `data-intro-line` / `data-intro-fade` drive the entrance animation.
 */
export function HeroIntro() {
  return (
    <div className="mx-auto flex h-full min-h-[inherit] max-w-[1800px] flex-col justify-between px-5 pb-6 pt-24 md:px-10 md:pb-9 md:pt-32">
      <div className="label flex justify-between" data-intro-fade>
        <span>
          {brand.name} — {brand.studio}
        </span>
        <span className="hidden md:inline">
          {brand.city} · {brand.season}
        </span>
      </div>

      <div>
        <h1 className="text-[18.5vw] font-medium uppercase md:text-[length:var(--text-display)]" style={{ lineHeight: 0.86, letterSpacing: "-0.045em" }}>
          {brand.heroTitle.map((w, i) => (
            <span key={w} className={`block overflow-hidden ${i === 1 ? "md:pl-[18vw]" : ""} ${i === 2 ? "md:text-right" : ""}`}>
              <span data-intro-line className="inline-block">
                {i === 1 ? <em className="font-serif font-normal normal-case italic tracking-[-0.02em]">{w.toLowerCase()}</em> : w}
              </span>
            </span>
          ))}
        </h1>

        <div className="mt-8 grid items-end gap-6 md:mt-10 md:grid-cols-12">
          <p data-intro-fade className="max-w-xs text-[15px] leading-relaxed text-bone/85 md:col-span-4">
            {brand.heroCopy}
          </p>
          <div data-intro-fade className="md:col-span-4 md:col-start-5 md:flex md:justify-center">
            <Link
              href="/shop"
              className="group inline-flex items-center gap-3 border border-bone/60 px-6 py-3.5 text-[13px] tracking-[0.06em] backdrop-blur-sm transition-colors duration-500 hover:bg-bone hover:text-carbon"
            >
              Explorar la colección
              <ArrowDownRight size={16} strokeWidth={1.4} className="transition-transform duration-500 group-hover:-rotate-45" />
            </Link>
          </div>
          <div data-intro-fade className="label flex items-end justify-between md:col-span-4 md:justify-end md:gap-10">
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
  );
}
