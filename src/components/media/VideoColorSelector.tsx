"use client";
import { useCallback, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { media } from "@/config/media";
import type { ColorVariant } from "@/lib/types";
import { cn } from "@/lib/format";
import { MorphVideoPlayer } from "./MorphVideoPlayer";
import { GarmentRecolorEngine } from "./GarmentRecolorEngine";
import { ProductImage } from "../product/ProductImage";

const MODE_LABEL: Record<ColorVariant["mode"], string> = {
  segment: "Color real filmado",
  recolor: "Recolor en tiempo real · máscara de prenda",
  still: "Fotografía de la variante",
  pending: "Vista de este color pendiente — se muestra una ilustración",
};

/**
 * Media stage for the t-shirt. Chooses the right strategy per colour:
 *  A · segment → MorphVideoPlayer scrubs to the real colourway
 *  B · recolor → travel to the base colour, then GarmentRecolorEngine dyes it
 *  C · still / pending → crossfade to photography or provisional art
 */
export function VideoColorSelector({
  colors,
  selected,
  className,
  showCaption = true,
}: {
  colors: ColorVariant[];
  selected: ColorVariant;
  className?: string;
  showCaption?: boolean;
}) {
  const tee = media.tee;
  const rc = media.teeRecolor;
  const [settled, setSettled] = useState<{ id: string; time: number }>({ id: "", time: 0 });
  const onSettled = useCallback((id: string, time: number) => setSettled({ id, time }), []);
  const [webglOk, setWebglOk] = useState(true);
  const onUnsupported = useCallback(() => setWebglOk(false), []);

  const isRecolor = selected.mode === "recolor";
  const recolorOn = isRecolor && webglOk && settled.id === rc.baseColorId;
  // same instant as the frozen morph frame → the dye starts with no jump
  const frame = Math.round(settled.time * tee.fps) - rc.sourceFrames[0];
  const packedTime = (Math.max(0, Math.min(rc.sourceFrames[1] - rc.sourceFrames[0], frame)) + 0.5) / rc.packedFps;
  const morphTarget = selected.mode === "segment" ? selected.id : rc.baseColorId;
  const stillVisible = selected.mode === "still" || selected.mode === "pending" || (isRecolor && !webglOk);
  const hasRecolor = colors.some((c) => c.mode === "recolor");

  return (
    <div className={cn("relative overflow-hidden bg-[#d9d6cf]", className)} style={{ aspectRatio: tee.aspect }}>
      <MorphVideoPlayer
        src={tee.src}
        srcMobile={tee.srcMobile}
        poster={tee.poster}
        segments={tee.segments}
        duration={tee.duration}
        fps={tee.fps}
        targetColorId={morphTarget}
        onSettled={onSettled}
        className="absolute inset-0"
        label={`Video de la prenda en color ${selected.name}`}
      />

      {hasRecolor && (
        <div
          className="absolute inset-0 transition-opacity duration-300"
          style={{ opacity: recolorOn ? 1 : 0 }}
          aria-hidden={!recolorOn}
        >
          <GarmentRecolorEngine
            src={rc.src}
            meanLuma={rc.meanLuma}
            color={selected.hex}
            active={recolorOn}
            time={packedTime}
            aspect={rc.aspect}
            label={`Prenda recoloreada en ${selected.name}`}
            onUnsupported={onUnsupported}
          />
        </div>
      )}

      <AnimatePresence>
        {stillVisible && (
          <motion.div
            key={selected.id}
            className="absolute inset-0"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.45 }}
          >
            <ProductImage media={selected.media[0]} color={selected.hex} sizes="(max-width: 768px) 100vw, 50vw" />
          </motion.div>
        )}
      </AnimatePresence>

      {showCaption && (
        <div className="pointer-events-none absolute bottom-0 left-0 right-0 flex items-end justify-between gap-4 p-4 text-[10px] uppercase tracking-[0.18em] text-bone md:p-5">
          <span className="bg-carbon/70 px-2 py-1 backdrop-blur-sm" aria-live="polite">
            {selected.name} — {isRecolor && !webglOk ? MODE_LABEL.still : MODE_LABEL[selected.mode]}
          </span>
        </div>
      )}
    </div>
  );
}
