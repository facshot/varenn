"use client";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { ArrowRight } from "lucide-react";
import { ScrollTrigger, gsap, useGSAP } from "@/lib/gsap";
import { useHydrated, useIsMobile, usePrefersReducedMotion } from "@/hooks/useMedia";
import { useInView } from "@/hooks/useInView";
import { cn } from "@/lib/format";

export interface Chapter {
  from: number;
  to: number;
  kicker: string;
  title: string;
  body: string;
  cta?: { label: string; href: string };
}

interface Props {
  /** all-intra video; null while it has not been delivered */
  src: string | null;
  /** lighter all-intra encode for ≤ 767px */
  srcMobile?: string | null;
  /** optional stand-in used (and labelled) until `src` exists */
  preview?: string | null;
  poster: string;
  aspect: number;
  /** pinned scroll distance, in viewport heights */
  length?: number;
  chapters: readonly Chapter[];
  /**
   * Replaces chapter 0 with a full-screen block (e.g. the hero title) — used
   * when the cinematic opens the page.
   */
  intro?: ReactNode;
  /** background matching the footage's own backdrop */
  backdrop?: string;
  id?: string;
  label?: string;
}

/**
 * Reusable scroll-scrubbed cinematic.
 * The section pins, scroll progress maps to video time (forward on scroll
 * down, backwards on scroll up). Time is eased toward the target every frame
 * and a new seek is only issued once the previous one has resolved (or
 * re-issued if it hangs), which avoids jumps on fast scrolls. The video never
 * autoplays. Encode sources all-intra (`-g 1`) for instant seeks — see README.
 */
export function ScrollCinematic({
  src,
  srcMobile,
  preview,
  poster,
  aspect,
  length = 4,
  chapters,
  intro,
  backdrop = "#171717",
  id,
  label = "Historia de la colección",
}: Props) {
  const root = useRef<HTMLElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  const bar = useRef<HTMLDivElement>(null);
  const progress = useRef(0);
  const [active, setActive] = useState(0);
  const reduced = usePrefersReducedMotion();
  const isMobile = useIsMobile();
  // the media query is only known after hydration: never pin before that,
  // or a reduced-motion visitor would be left with an orphaned pin-spacer
  const hydrated = useHydrated();
  const near = useInView(root, "1200px");
  const [armed, setArmed] = useState(!!intro);
  if (near && !armed) setArmed(true);
  const full = src ?? preview ?? null;
  const source = isMobile && src && srcMobile ? srcMobile : full;
  const isPreview = !src && !!preview;

  useGSAP(
    () => {
      if (reduced || !hydrated) return;
      const st = ScrollTrigger.create({
        trigger: root.current,
        start: "top top",
        end: () => `+=${window.innerHeight * length}`,
        pin: true,
        pinSpacing: true,
        anticipatePin: 1,
        invalidateOnRefresh: true,
        onUpdate: (self) => {
          progress.current = self.progress;
        },
      });
      if (intro) {
        // opening: the frame settles in, the intro lines rise
        gsap.from("[data-sc-frame]", { scale: 1.08, opacity: 0, duration: 1.8, ease: "expo.out" });
        gsap.from("[data-intro-line]", { yPercent: 115, duration: 1.3, stagger: 0.08, delay: 0.3, ease: "expo.out" });
        gsap.from("[data-intro-fade]", { opacity: 0, y: 14, duration: 1, stagger: 0.07, delay: 0.7, ease: "expo.out" });
      } else {
        gsap.from("[data-sc-frame]", {
          scale: 0.86,
          ease: "none",
          scrollTrigger: { trigger: root.current, start: "top bottom", end: "top top", scrub: true },
        });
      }
      return () => st.kill();
    },
    { scope: root, dependencies: [reduced, hydrated, length] },
  );

  // eased playhead loop
  useEffect(() => {
    if (reduced) return;
    const v = video.current;
    let raf = 0;
    let smooth = 0;
    let lastIdx = -1;
    let seekAt = 0;
    const loop = (now: number) => {
      smooth += (progress.current - smooth) * 0.14;
      if (Math.abs(progress.current - smooth) < 0.0005) smooth = progress.current;
      if (bar.current) bar.current.style.transform = `scaleX(${smooth})`;
      const idx = Math.max(0, chapters.findIndex((c) => smooth >= c.from && smooth < c.to));
      if (idx !== lastIdx) {
        lastIdx = idx;
        setActive(idx);
      }
      // seek only when the previous seek resolved, or re-issue if it hangs (WebKit)
      const stuck = !!v?.seeking && now - seekAt > 1000;
      if (v && v.duration && (!v.seeking || stuck) && v.readyState >= 1) {
        const t = smooth * Math.max(0, v.duration - 0.05);
        if (Math.abs(v.currentTime - t) > 1 / 60) {
          v.currentTime = t;
          seekAt = now;
        }
      }
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [reduced, chapters, source]);

  // iOS Safari only paints seeked frames after a user-initiated play()
  useEffect(() => {
    const v = video.current;
    if (!v) return;
    const unlock = () => {
      v.play()
        .then(() => v.pause())
        .catch(() => {});
    };
    window.addEventListener("touchstart", unlock, { once: true, passive: true });
    return () => window.removeEventListener("touchstart", unlock);
  }, [source, armed]);

  if (reduced) {
    return (
      <section id={id} data-nav="dark" className="px-5 pb-24 pt-28 text-bone md:px-10" style={{ backgroundColor: backdrop }} aria-label={label}>
        {intro && <div className="mx-auto mb-16 max-w-[1800px]">{intro}</div>}
        <div className="mx-auto grid max-w-[1400px] gap-12 md:grid-cols-2">
          <div className="relative w-full" style={{ aspectRatio: aspect }}>
            <Image src={poster} alt="Fotograma de la colección" fill preload={!!intro} sizes="(max-width: 768px) 100vw, 50vw" className="object-cover" />
          </div>
          <ol className="space-y-10">
            {chapters.slice(intro ? 1 : 0).map((c) => (
              <ChapterText key={c.title} c={c} />
            ))}
          </ol>
        </div>
      </section>
    );
  }

  const introActive = !!intro && active === 0;

  return (
    <section
      ref={root}
      id={id}
      data-nav="dark"
      className="relative h-[100svh] min-h-[560px] overflow-hidden text-bone"
      style={{ backgroundColor: backdrop }}
      aria-label={label}
      data-testid="scroll-cinematic"
    >
      {/* ambient plate on landscape screens: the vertical film's own poster, blurred */}
      <div className="absolute inset-0 hidden opacity-60 landscape:block" aria-hidden>
        <Image src={poster} alt="" fill preload={!!intro} sizes="100vw" className="scale-125 object-cover blur-3xl" />
      </div>

      <div className="absolute inset-0 flex items-center justify-center">
        <div
          data-sc-frame
          className="relative h-full w-full landscape:aspect-[var(--a)] landscape:w-auto"
          style={{ ["--a" as string]: String(aspect) }}
        >
          {source ? (
            <video
              ref={video}
              src={armed ? source : undefined}
              poster={poster}
              muted
              playsInline
              preload="auto"
              className="h-full w-full object-cover"
              aria-label="Video controlado por el desplazamiento"
              disablePictureInPicture
              data-testid="scroll-video"
            />
          ) : (
            <Placeholder />
          )}
        </div>
      </div>
      <div className="absolute inset-0 bg-gradient-to-r from-carbon/70 via-transparent to-carbon/50" aria-hidden />
      {/* portrait: copy sits over the garment, so the shade climbs higher and darker */}
      <div
        className="absolute inset-x-0 bottom-0 h-3/4 bg-gradient-to-t from-carbon/90 via-carbon/55 to-transparent landscape:h-1/2 landscape:from-carbon/70 landscape:via-transparent"
        aria-hidden
      />

      {intro && (
        <div
          className={cn(
            "absolute inset-0 z-10 transition-[opacity,transform] duration-700 ease-[var(--ease-out-expo)]",
            introActive ? "translate-y-0 opacity-100" : "pointer-events-none -translate-y-8 opacity-0",
          )}
          aria-hidden={!introActive}
          data-testid="chapter-0"
          data-active={introActive}
        >
          {intro}
        </div>
      )}

      <div className="relative z-10 mx-auto flex h-full max-w-[1800px] flex-col justify-between px-5 pb-8 pt-24 md:px-10 md:pb-10 md:pt-28">
        <div className={cn("label flex justify-between text-bone/60 transition-opacity duration-500", introActive && "opacity-0")}>
          <span>Studio 01 — Film</span>
          {isPreview && <span data-testid="scroll-preview-flag">Vista previa · video definitivo pendiente</span>}
        </div>

        <div className="relative min-h-[260px] md:max-w-[520px]">
          {chapters.map((c, i) =>
            intro && i === 0 ? null : (
              <div
                key={c.title}
                className={cn(
                  "absolute bottom-0 left-0 right-0 transition-[opacity,transform] duration-700 ease-[var(--ease-out-expo)]",
                  i === active ? "translate-y-0 opacity-100" : i < active ? "-translate-y-6 opacity-0" : "pointer-events-none translate-y-6 opacity-0",
                )}
                aria-hidden={i !== active}
                data-testid={`chapter-${i}`}
                data-active={i === active}
              >
                <ChapterText c={c} interactive={i === active} last={i === chapters.length - 1} />
              </div>
            ),
          )}
        </div>

        <div className={cn("flex items-center gap-4 transition-opacity duration-500", introActive && "opacity-0")}>
          <span className="label tabular-nums">0{active + 1}</span>
          <div className="relative h-px flex-1 bg-bone/20">
            <div ref={bar} className="absolute inset-0 origin-left bg-bone" style={{ transform: "scaleX(0)" }} />
          </div>
          <span className="label tabular-nums text-bone/60">0{chapters.length}</span>
        </div>
      </div>
    </section>
  );
}

function ChapterText({ c, interactive = true, last = true }: { c: Chapter; interactive?: boolean; last?: boolean }) {
  return (
    <div>
      <p className="label text-bone/60">{c.kicker}</p>
      <h2 className="mt-3 text-[2.6rem] font-medium leading-[0.95] tracking-[-0.045em] md:text-[4.2rem]">{c.title}</h2>
      <p className="mt-4 max-w-sm text-[15px] leading-relaxed text-bone/80">{c.body}</p>
      {c.cta && (
        <Link
          href={c.cta.href}
          tabIndex={interactive ? 0 : -1}
          className="group mt-7 inline-flex items-center gap-3 bg-bone px-6 py-3.5 text-[13px] tracking-[0.06em] text-carbon"
          data-testid={last ? "scroll-cta" : "chapter-cta"}
        >
          {c.cta.label}
          <ArrowRight size={16} strokeWidth={1.4} className="transition-transform duration-500 group-hover:translate-x-1" />
        </Link>
      )}
    </div>
  );
}

/** Elegant stand-in when neither the final video nor a preview exists. */
function Placeholder() {
  return (
    <div className="relative flex h-full w-full items-center justify-center overflow-hidden bg-[#1f1f1e]">
      <div className="absolute inset-[12%] border border-bone/10" />
      <div className="absolute inset-[24%] border border-bone/10" />
      <p className="label relative text-bone/40">Film en producción</p>
    </div>
  );
}
