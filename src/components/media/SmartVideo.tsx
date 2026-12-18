"use client";
import { forwardRef, useEffect, useImperativeHandle, useRef, useState } from "react";
import type { VideoSource } from "@/config/media";
import { useInView } from "@/hooks/useInView";
import { useHydrated, useIsMobile, usePrefersReducedMotion, useSlowConnection } from "@/hooks/useMedia";
import { cn } from "@/lib/format";

interface Props {
  source: VideoSource;
  className?: string;
  /** object-fit; "cover" crops but never stretches */
  fit?: "cover" | "contain";
  /** eager = start loading immediately (hero). Otherwise loads near viewport. */
  eager?: boolean;
  playbackRate?: number;
  label: string;
  onReady?: () => void;
}

/**
 * Autoplaying, muted, inline background video that:
 * - only receives a src when near the viewport (lazy, no bulk downloads)
 * - pauses when off-screen and resumes when visible
 * - uses the light mobile encode on small screens
 * - shows only the poster on Save-Data / 2G or prefers-reduced-motion
 */
export const SmartVideo = forwardRef<HTMLVideoElement | null, Props>(function SmartVideo(
  { source, className, fit = "cover", eager = false, playbackRate = 1, label, onReady },
  forwarded,
) {
  const ref = useRef<HTMLVideoElement>(null);
  useImperativeHandle(forwarded, () => ref.current as HTMLVideoElement);
  const near = useInView(ref, "300px");
  const visible = useInView(ref, "0px");
  const isMobile = useIsMobile();
  const reduced = usePrefersReducedMotion();
  const slow = useSlowConnection();
  const [armed, setArmed] = useState(eager);
  const staticOnly = reduced || slow;

  if (!armed && near) setArmed(true);

  const src = isMobile && source.srcMobile ? source.srcMobile : source.src;

  // WebM (VP9) is offered to desktop Chromium/Firefox only. Apple engines get
  // H.264 (hardware decoded); and if a WebM source stalls or errors anywhere,
  // the watchdog below falls back to MP4 so the hero never stays black.
  const hydrated = useHydrated();
  const apple = hydrated && /^Apple/.test(navigator.vendor);
  const [webmFailed, setWebmFailed] = useState(false);
  const useWebm = !!source.webm && !isMobile && !apple && !webmFailed;
  const sourceKey = `${useWebm ? "webm" : "mp4"}|${src}`;

  // <source> children are injected/changed after mount → (re)load explicitly
  const loadedKey = useRef<string | null>(eager ? sourceKey : null);
  useEffect(() => {
    if (staticOnly) {
      // the server HTML may already have started a download (the media query
      // is unknown before hydration): load() with no sources aborts it
      if (loadedKey.current !== "static") {
        loadedKey.current = "static";
        ref.current?.load();
      }
      return;
    }
    if (!armed || loadedKey.current === sourceKey) return;
    loadedKey.current = sourceKey;
    ref.current?.load();
  }, [armed, staticOnly, sourceKey]);

  useEffect(() => {
    if (!armed || staticOnly || !useWebm) return;
    const t = setTimeout(() => {
      const v = ref.current;
      if (v && v.readyState === 0 && /\.webm(\?|$)/.test(v.currentSrc)) setWebmFailed(true);
    }, 4000);
    return () => clearTimeout(t);
  }, [armed, staticOnly, useWebm]);

  useEffect(() => {
    const v = ref.current;
    if (!v || staticOnly || !armed) return;
    v.playbackRate = playbackRate;
    if (visible) {
      v.play().catch(() => {
        /* autoplay blocked: poster stays visible */
      });
    } else {
      v.pause();
    }
  }, [visible, armed, staticOnly, playbackRate, sourceKey]);

  return (
    <video
      ref={ref}
      className={cn("h-full w-full", fit === "cover" ? "object-cover" : "object-contain", className)}
      poster={source.poster}
      muted
      loop
      playsInline
      autoPlay={!staticOnly && eager}
      preload={eager ? "auto" : "none"}
      aria-label={label}
      disablePictureInPicture
      onLoadedData={onReady}
    >
      {armed && !staticOnly && (
        <>
          {useWebm && <source src={source.webm} type='video/webm; codecs="vp9"' onError={() => setWebmFailed(true)} />}
          <source src={src} type="video/mp4" />
        </>
      )}
    </video>
  );
});
