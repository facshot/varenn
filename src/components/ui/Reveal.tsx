"use client";
import { useRef, type ElementType, type ReactNode } from "react";
import { gsap, useGSAP } from "@/lib/gsap";
import { cn } from "@/lib/format";

/**
 * Masked line/word reveal. Words slide up from behind an overflow mask
 * when the element enters the viewport. Text stays real, selectable text;
 * reduced-motion users get it immediately.
 */
export function RevealText({
  as: Tag = "h2",
  text,
  className,
  delay = 0,
  stagger = 0.06,
  immediate = false,
}: {
  as?: ElementType;
  text: string | string[];
  className?: string;
  delay?: number;
  stagger?: number;
  immediate?: boolean;
}) {
  const ref = useRef<HTMLElement>(null);
  const lines = Array.isArray(text) ? text : [text];

  useGSAP(
    () => {
      const words = ref.current?.querySelectorAll<HTMLElement>("[data-w]");
      if (!words?.length) return;
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        gsap.from(words, {
          yPercent: 110,
          duration: 1.1,
          ease: "expo.out",
          stagger,
          delay,
          scrollTrigger: immediate ? undefined : { trigger: ref.current, start: "top 88%", once: true },
        });
      });
      return () => mm.revert();
    },
    { scope: ref },
  );

  return (
    <Tag ref={ref} className={className}>
      {lines.map((line, li) => (
        <span key={li} className="block">
          {line.split(" ").map((w, wi) => (
            <span key={wi} className="inline-block overflow-hidden pb-[0.08em] -mb-[0.08em] align-top">
              <span data-w className="inline-block will-change-transform">
                {w}
                {wi < line.split(" ").length - 1 ? "\u00a0" : ""}
              </span>
            </span>
          ))}
        </span>
      ))}
    </Tag>
  );
}

/** Fades/lifts children in when they enter the viewport. */
export function Reveal({ children, className, y = 24, delay = 0 }: { children: ReactNode; className?: string; y?: number; delay?: number }) {
  const ref = useRef<HTMLDivElement>(null);
  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        gsap.from(ref.current, {
          y,
          opacity: 0,
          duration: 1,
          delay,
          ease: "expo.out",
          scrollTrigger: { trigger: ref.current, start: "top 90%", once: true },
        });
      });
      return () => mm.revert();
    },
    { scope: ref },
  );
  return (
    <div ref={ref} className={cn(className)}>
      {children}
    </div>
  );
}

/** Image/video mask reveal: a clip-path wipe from bottom. */
export function MaskReveal({ children, className }: { children: ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        gsap.fromTo(
          ref.current,
          { clipPath: "inset(100% 0% 0% 0%)" },
          {
            clipPath: "inset(0% 0% 0% 0%)",
            duration: 1.4,
            ease: "expo.inOut",
            scrollTrigger: { trigger: ref.current, start: "top 85%", once: true },
          },
        );
      });
      return () => mm.revert();
    },
    { scope: ref },
  );
  return (
    <div ref={ref} className={className}>
      {children}
    </div>
  );
}
