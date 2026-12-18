"use client";
import { motion } from "motion/react";
import type { ColorVariant, Size } from "@/lib/types";
import { cn } from "@/lib/format";

/** Colour swatches + size grid. Controlled: parent owns the selection. */
export function ColorSwatches({
  colors,
  value,
  onChange,
  tone = "light",
  idPrefix,
}: {
  colors: ColorVariant[];
  value: string;
  onChange: (id: string) => void;
  tone?: "light" | "dark";
  idPrefix: string;
}) {
  const current = colors.find((c) => c.id === value);
  return (
    <fieldset>
      <legend className="label mb-3 flex w-full justify-between">
        <span>Color</span>
        <span className={tone === "dark" ? "text-bone/60" : "text-ink-soft"}>{current?.name}</span>
      </legend>
      <div className="flex flex-wrap gap-2.5" role="radiogroup" aria-label="Color">
        {colors.map((c) => {
          const active = c.id === value;
          return (
            <button
              key={c.id}
              type="button"
              role="radio"
              aria-checked={active}
              aria-label={`${c.name}${c.mode === "pending" ? " (vista pendiente)" : ""}`}
              title={c.name}
              data-testid={`${idPrefix}-color-${c.id}`}
              onClick={() => onChange(c.id)}
              className={cn(
                "relative h-9 w-9 rounded-full transition-transform duration-300 hover:scale-105 active:scale-95",
                "outline-offset-[3px]",
              )}
            >
              <span
                className="absolute inset-0 rounded-full"
                style={{
                  background: c.hex,
                  boxShadow: `inset 0 0 0 1px ${tone === "dark" ? "rgba(255,255,255,0.18)" : "rgba(23,23,23,0.12)"}`,
                }}
              />
              {active && (
                <motion.span
                  layoutId={`${idPrefix}-ring`}
                  className={cn("absolute -inset-[5px] rounded-full border", tone === "dark" ? "border-bone" : "border-carbon")}
                  transition={{ type: "spring", stiffness: 420, damping: 34 }}
                />
              )}
              {c.mode === "recolor" && (
                <span className="absolute -bottom-1 -right-1 h-2 w-2 rounded-full border border-bone bg-olive" aria-hidden />
              )}
            </button>
          );
        })}
      </div>
    </fieldset>
  );
}

export function SizeSelector({
  sizes,
  stock,
  value,
  onChange,
  onGuide,
  tone = "light",
  idPrefix,
}: {
  sizes: Size[];
  stock: Partial<Record<Size, number>>;
  value: Size | null;
  onChange: (s: Size) => void;
  onGuide?: () => void;
  tone?: "light" | "dark";
  idPrefix: string;
}) {
  const left = value ? stock[value] ?? 0 : null;
  return (
    <fieldset>
      <legend className="label mb-3 flex w-full items-center justify-between">
        <span>Talle</span>
        {onGuide && (
          <button type="button" onClick={onGuide} className="link-draw normal-case tracking-normal" style={{ fontFamily: "var(--font-sans)", fontSize: 12 }}>
            Guía de talles
          </button>
        )}
      </legend>
      <div className="grid grid-cols-6 gap-px" role="radiogroup" aria-label="Talle">
        {sizes.map((s) => {
          const n = stock[s] ?? 0;
          const out = n <= 0;
          const active = s === value;
          return (
            <button
              key={s}
              type="button"
              role="radio"
              aria-checked={active}
              aria-disabled={out}
              aria-label={`Talle ${s === "U" ? "único" : s}${out ? ", sin stock" : ""}`}
              data-testid={`${idPrefix}-size-${s}`}
              onClick={() => !out && onChange(s)}
              className={cn(
                "relative h-11 text-[13px] tabular-nums transition-colors duration-200",
                tone === "dark" ? "border border-bone/20" : "border border-carbon/15",
                active && (tone === "dark" ? "border-bone bg-bone text-carbon" : "border-carbon bg-carbon text-bone"),
                !active && !out && (tone === "dark" ? "hover:border-bone/60" : "hover:border-carbon/60"),
                out && "cursor-not-allowed opacity-35",
              )}
            >
              {s === "U" ? "Único" : s}
              {out && <span aria-hidden className="absolute inset-0 m-auto h-px w-[60%] rotate-[-24deg] bg-current" />}
            </button>
          );
        })}
      </div>
      <p className={cn("label mt-3 h-4", tone === "dark" ? "text-bone/60" : "text-ink-soft")} aria-live="polite" data-testid={`${idPrefix}-stock`}>
        {left === null ? "Seleccioná un talle" : left > 3 ? "Disponible — envío en 24 h" : `Últimas ${left} unidades`}
      </p>
    </fieldset>
  );
}

export function QuantityStepper({
  value,
  onChange,
  max = 10,
  tone = "light",
}: {
  value: number;
  onChange: (n: number) => void;
  max?: number;
  tone?: "light" | "dark";
}) {
  return (
    <div className={cn("flex h-12 items-center border", tone === "dark" ? "border-bone/25" : "border-carbon/15")} role="group" aria-label="Cantidad">
      <button type="button" className="h-full w-10 text-lg disabled:opacity-30" onClick={() => onChange(value - 1)} disabled={value <= 1} aria-label="Restar uno">
        −
      </button>
      <span className="w-6 text-center text-sm tabular-nums" aria-live="polite">
        {value}
      </span>
      <button type="button" className="h-full w-10 text-lg disabled:opacity-30" onClick={() => onChange(value + 1)} disabled={value >= max} aria-label="Sumar uno">
        +
      </button>
    </div>
  );
}
