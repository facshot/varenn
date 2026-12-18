"use client";

import { useEffect, useRef, useState } from "react";

/**
 * Giant footer wordmark that breathes: each letter racks into focus
 * (blur → sharp) in a left-to-right cascade, holds, then drifts back out
 * of focus. A faint outline stays underneath so the area never empties,
 * and a soft light sweep crosses the letters. Paused while off-screen.
 */
export function FooterWordmark({ text }: { text: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([entry]) => setPlaying(entry.isIntersecting), { threshold: 0.15 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const letters = Array.from(text);

  return (
    <div
      ref={ref}
      aria-hidden="true"
      data-playing={playing ? "true" : "false"}
      className="wordmark relative mt-24 select-none text-center font-medium leading-[0.8] tracking-[-0.06em]"
      style={{ fontSize: "clamp(5rem, 24vw, 26rem)" }}
    >
      {/* All three layers split the word into the same inline-block letters,
          so kerning is identical and they line up exactly. */}

      {/* ghost outline — always present */}
      <div className="wordmark-ghost">
        {letters.map((ch, i) => (
          <span key={i} className="inline-block">{ch}</span>
        ))}
      </div>

      {/* letters racking in and out of focus */}
      <div className="absolute inset-0">
        {letters.map((ch, i) => (
          <span key={i} className="wordmark-letter" style={{ animationDelay: `${i * 0.22}s` }}>
            {ch}
          </span>
        ))}
      </div>

      {/* light sweep */}
      <div className="wordmark-sheen absolute inset-0">
        {letters.map((ch, i) => (
          <span key={i} className="inline-block">{ch}</span>
        ))}
      </div>
    </div>
  );
}
