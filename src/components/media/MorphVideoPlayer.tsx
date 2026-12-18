"use client";
import { useEffect, useRef, useState } from "react";
import type { MorphSegment } from "@/config/media";
import { useInView } from "@/hooks/useInView";
import { useIsMobile, usePrefersReducedMotion } from "@/hooks/useMedia";
import { cn } from "@/lib/format";

interface Props {
  src: string;
  srcMobile?: string;
  poster: string;
  segments: readonly MorphSegment[];
  duration: number;
  fps: number;
  targetColorId: string;
  /** called once the playhead rests inside the target colour's hold range */
  onSettled?: (colorId: string, time: number) => void;
  className?: string;
  label: string;
}

const TRAVEL_SPEED = 1.5; // video-seconds per second while morphing to a colour

/**
 * Nivel A — real colourways, one source.
 * The playhead is driven by script (not by native playback) so it can move
 * forwards AND backwards through the fabric morph to any colour. The file is
 * encoded all-intra, so every seek lands on a keyframe and stays cheap.
 * Motion happens only during a colour change: once the playhead reaches the
 * chosen colour it stays still on that frame.
 */
export function MorphVideoPlayer({
  src,
  srcMobile,
  poster,
  segments,
  duration,
  fps,
  targetColorId,
  onSettled,
  className,
  label,
}: Props) {
  const ref = useRef<HTMLVideoElement>(null);
  const visible = useInView(ref, "100px");
  // lazy: the file is only requested when the player approaches the viewport
  const near = useInView(ref, "900px");
  const [armed, setArmed] = useState(false);
  if (near && !armed) setArmed(true);
  const reduced = usePrefersReducedMotion();
  const isMobile = useIsMobile();
  const state = useRef({ t: segments[0].hold[0], settledFor: "" });
  const targetRef = useRef(targetColorId);
  const settledCb = useRef(onSettled);
  useEffect(() => {
    settledCb.current = onSettled;
  }, [onSettled]);

  useEffect(() => {
    targetRef.current = targetColorId;
    state.current.settledFor = "";
  }, [targetColorId]);

  useEffect(() => {
    const v = ref.current;
    if (!v || !visible) return;
    let raf = 0;
    let last = performance.now();
    let seekAt = 0;
    const minStep = 1 / (fps * 2);

    const tick = (now: number) => {
      const dt = Math.min(0.1, (now - last) / 1000);
      last = now;
      const s = state.current;
      const seg = segments.find((x) => x.colorId === targetRef.current) ?? segments[0];
      const [a, b] = seg.hold;

      if (s.t < a || s.t > b) {
        if (reduced) {
          s.t = (a + b) / 2; // jump; the opacity crossfade below softens it
          v.style.opacity = "0.35";
          requestAnimationFrame(() => (v.style.opacity = "1"));
        } else {
          const dir = s.t < a ? 1 : -1;
          s.t += dir * TRAVEL_SPEED * dt;
          // arrive on the first clean frame of the colour and stop there
          if ((dir > 0 && s.t >= a) || (dir < 0 && s.t <= b)) s.t = dir > 0 ? a : b;
        }
      } else if (s.settledFor !== seg.colorId) {
        s.settledFor = seg.colorId;
        settledCb.current?.(seg.colorId, s.t);
      }

      s.t = Math.max(0, Math.min(duration - 1 / fps, s.t));
      // only issue a new seek once the previous one has resolved — unless it
      // hangs (WebKit can leave `seeking` stuck for seconds): then re-issue
      const stuck = v.seeking && now - seekAt > 1000;
      if ((!v.seeking || stuck) && v.readyState >= 1 && Math.abs(v.currentTime - s.t) >= minStep) {
        v.currentTime = s.t;
        seekAt = now;
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [visible, reduced, segments, duration, fps]);

  return (
    <video
      ref={ref}
      className={cn("h-full w-full object-cover transition-opacity duration-300", className)}
      src={armed ? (isMobile && srcMobile ? srcMobile : src) : undefined}
      poster={poster}
      muted
      playsInline
      preload="auto"
      aria-label={label}
      disablePictureInPicture
      // iOS Safari only decodes frames after a play() — prime then pause
      onLoadedMetadata={(e) => {
        const v = e.currentTarget;
        v.play()
          .then(() => v.pause())
          .catch(() => {});
      }}
    />
  );
}
