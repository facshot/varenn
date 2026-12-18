"use client";
import { useState } from "react";
import { useUi } from "@/store/ui";
import { Dialog } from "../ui/Dialog";
import { cn } from "@/lib/format";

const TOP = {
  cols: ["Talle", "Pecho", "Largo", "Hombro", "Manga"],
  rows: [
    ["XS", 96, 68, 44, 20],
    ["S", 102, 70, 46, 21],
    ["M", 108, 72, 48, 22],
    ["L", 114, 74, 50, 23],
    ["XL", 120, 76, 52, 24],
    ["XXL", 126, 78, 54, 25],
  ],
};
const BOTTOM = {
  cols: ["Talle", "Cintura", "Cadera", "Tiro", "Largo"],
  rows: [
    ["S", 76, 98, 28, 102],
    ["M", 80, 102, 29, 104],
    ["L", 84, 106, 30, 106],
    ["XL", 88, 110, 31, 108],
    ["XXL", 92, 114, 32, 110],
  ],
};

/** Global size-guide dialog, opened from any product via the UI store. */
export function SizeGuide() {
  const kind = useUi((s) => s.sizeGuide);
  const close = useUi((s) => s.openSizeGuide);
  const [unit, setUnit] = useState<"cm" | "in">("cm");
  const table = kind === "bottom" ? BOTTOM : TOP;
  const conv = (v: number | string) => (typeof v === "number" ? (unit === "cm" ? v : (v / 2.54).toFixed(1)) : v);

  return (
    <Dialog open={!!kind} onClose={() => close(null)} title="Guía de talles" testId="size-guide">
      <div className="p-5 md:p-7">
        <div className="flex items-end justify-between gap-4">
          <p className="max-w-sm text-[14px] leading-relaxed text-ink-soft">
            Medidas de la prenda en plano. Compará con una prenda tuya que te quede bien.
          </p>
          <div className="flex border border-carbon/15" role="group" aria-label="Unidad">
            {(["cm", "in"] as const).map((u) => (
              <button key={u} onClick={() => setUnit(u)} aria-pressed={unit === u} className={cn("label px-3 py-2", unit === u && "bg-carbon text-bone")}>
                {u}
              </button>
            ))}
          </div>
        </div>
        <div className="mt-6 overflow-x-auto">
          <table className="w-full min-w-[420px] text-left text-[14px] tabular-nums">
            <thead>
              <tr className="border-b border-carbon">
                {table.cols.map((c) => (
                  <th key={c} scope="col" className="label py-3 font-normal">{c}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {table.rows.map((r) => (
                <tr key={String(r[0])} className="border-b border-line">
                  {r.map((v, i) => (i === 0 ? <th key={i} scope="row" className="py-3 font-medium">{v}</th> : <td key={i} className="py-3 text-ink-soft">{conv(v)}</td>))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="label mt-6 text-ink-soft">Entre dos talles, elegí el mayor para un calce relajado.</p>
      </div>
    </Dialog>
  );
}
