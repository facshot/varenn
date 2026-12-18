"use client";
import { useSyncExternalStore } from "react";

function subscribeMq(query: string) {
  return (cb: () => void) => {
    const mq = window.matchMedia(query);
    mq.addEventListener("change", cb);
    return () => mq.removeEventListener("change", cb);
  };
}

/** SSR-safe media query (server snapshot = `fallback`). */
export function useMediaQuery(query: string, fallback = false) {
  return useSyncExternalStore(
    subscribeMq(query),
    () => window.matchMedia(query).matches,
    () => fallback,
  );
}

export const usePrefersReducedMotion = () => useMediaQuery("(prefers-reduced-motion: reduce)");
export const useIsMobile = () => useMediaQuery("(max-width: 767px)");
export const useCanHover = () => useMediaQuery("(hover: hover) and (pointer: fine)", true);

type NetInfo = { saveData?: boolean; effectiveType?: string; addEventListener?: (t: string, cb: () => void) => void; removeEventListener?: (t: string, cb: () => void) => void };
const conn = () => (typeof navigator !== "undefined" ? (navigator as Navigator & { connection?: NetInfo }).connection : undefined);

/** true on Save-Data or 2G connections → videos fall back to posters. */
export function useSlowConnection() {
  return useSyncExternalStore(
    (cb) => {
      const c = conn();
      c?.addEventListener?.("change", cb);
      return () => c?.removeEventListener?.("change", cb);
    },
    () => {
      const c = conn();
      return !!c && (!!c.saveData || /(^|-)2g$/.test(c.effectiveType ?? ""));
    },
    () => false,
  );
}

const noop = () => () => {};
/** false during SSR and the hydration pass, true afterwards. */
export function useHydrated() {
  return useSyncExternalStore(noop, () => true, () => false);
}
