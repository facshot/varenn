"use client";
import { useEffect, useRef, type ReactNode } from "react";
import { AnimatePresence, motion } from "motion/react";
import { X } from "lucide-react";
import { cn } from "@/lib/format";

/**
 * Accessible modal / side sheet: focus moves in and is trapped, Escape and
 * backdrop close it, focus returns to the trigger, page scroll is locked.
 */
export function Dialog({
  open,
  onClose,
  title,
  children,
  side = "center",
  className,
  testId,
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  children: ReactNode;
  side?: "center" | "right" | "bottom";
  className?: string;
  testId?: string;
}) {
  const panel = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const prev = document.activeElement as HTMLElement | null;
    const html = document.documentElement;
    const prevOverflow = html.style.overflow;
    html.style.overflow = "hidden";
    const t = setTimeout(() => panel.current?.querySelector<HTMLElement>("[data-autofocus], button, a, input")?.focus(), 60);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key === "Tab" && panel.current) {
        const f = panel.current.querySelectorAll<HTMLElement>(
          'a[href], button:not([disabled]), input:not([disabled]), select, textarea, [tabindex]:not([tabindex="-1"])',
        );
        if (!f.length) return;
        const first = f[0];
        const last = f[f.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };
    document.addEventListener("keydown", onKey);
    return () => {
      clearTimeout(t);
      document.removeEventListener("keydown", onKey);
      html.style.overflow = prevOverflow;
      prev?.focus?.();
    };
  }, [open, onClose]);

  const variants = {
    center: { initial: { opacity: 0, y: 24 }, animate: { opacity: 1, y: 0 }, exit: { opacity: 0, y: 16 } },
    right: { initial: { x: "100%" }, animate: { x: 0 }, exit: { x: "100%" } },
    bottom: { initial: { y: "100%" }, animate: { y: 0 }, exit: { y: "100%" } },
  }[side];

  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-[60]" data-testid={testId}>
          <motion.div
            className="absolute inset-0 bg-carbon/45"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.35 }}
            onClick={onClose}
          />
          <motion.div
            ref={panel}
            role="dialog"
            aria-modal="true"
            aria-label={title}
            className={cn(
              "absolute flex flex-col bg-bone text-carbon",
              side === "center" && "inset-x-3 top-1/2 max-h-[88dvh] -translate-y-1/2 overflow-y-auto md:inset-x-auto md:left-1/2 md:w-[min(760px,92vw)] md:-translate-x-1/2",
              side === "right" && "inset-y-0 right-0 w-full max-w-[460px]",
              side === "bottom" && "inset-x-0 bottom-0 max-h-[92dvh] overflow-y-auto",
              className,
            )}
            {...variants}
            transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
          >
            <div className="flex items-center justify-between border-b border-line px-5 py-4 md:px-7">
              <h2 className="label">{title}</h2>
              <button onClick={onClose} className="-mr-2 p-2" aria-label="Cerrar">
                <X size={18} strokeWidth={1.4} />
              </button>
            </div>
            {children}
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
