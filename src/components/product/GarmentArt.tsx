import type { GarmentKind } from "@/lib/types";

/**
 * Provisional editorial illustrations for products without photography.
 * Flat studio silhouettes in the variant colour, with seams and volume.
 * Replace with real photography by switching the variant media to
 * { type: "image", src } in src/config/catalog.ts.
 */

const BODY = "M140 72 Q200 98 260 72";
const SHAPES: Record<GarmentKind, { body: string; details: string[]; fills?: string[] }> = {
  tee: {
    body: "M140 70 Q200 96 260 70 L332 96 L372 178 L322 198 L302 168 L304 432 Q200 444 96 432 L98 168 L78 198 L28 178 L68 96 Z",
    details: [BODY, "M102 420 Q200 432 298 420", "M78 198 L98 168", "M322 198 L302 168"],
  },
  longsleeve: {
    body: "M140 70 Q200 96 260 70 L322 92 Q348 122 354 200 L374 410 L338 416 L312 214 L302 200 L304 432 Q200 444 96 432 L98 200 L88 214 L62 416 L26 410 L46 200 Q52 122 78 92 Z",
    details: [BODY, "M30 380 L64 386", "M336 386 L370 380", "M100 420 Q200 432 300 420"],
  },
  crewneck: {
    body: "M140 70 Q200 96 260 70 L324 94 Q350 124 356 204 L376 404 L338 412 L314 216 L304 202 L306 426 Q200 440 94 426 L96 202 L86 216 L62 412 L24 404 L44 204 Q50 124 76 94 Z",
    details: [BODY, "M146 80 Q200 112 254 80", "M28 372 L66 380", "M334 380 L372 372", "M96 396 Q200 410 304 396"],
    fills: ["M94 396 Q200 410 306 396 L306 426 Q200 440 94 426 Z"],
  },
  hoodie: {
    body: "M150 52 Q200 20 250 52 L262 74 L326 96 Q352 126 358 206 L378 404 L340 412 L316 218 L306 204 L308 428 Q200 442 92 428 L94 204 L84 218 L60 412 L22 404 L42 206 Q48 126 74 96 L138 74 Z",
    details: ["M150 54 Q200 120 250 54", "M186 96 L182 170", "M214 96 L218 170", "M136 300 L264 300 L280 380 L120 380 Z", "M94 400 Q200 414 306 400", "M26 374 L62 382", "M338 382 L374 374"],
  },
  overshirt: {
    body: "M136 66 L200 92 L264 66 L326 92 Q350 122 356 200 L374 414 L338 420 L314 212 L304 200 L306 442 L94 442 L96 200 L86 212 L62 420 L26 414 L44 200 Q50 122 74 92 Z",
    details: ["M136 66 L168 118 L200 92 L232 118 L264 66", "M200 92 L200 442", "M118 170 L176 170 L176 226 L118 226 Z", "M224 170 L282 170 L282 226 L224 226 Z"],
  },
  vest: {
    body: "M140 64 L200 96 L260 64 L300 74 Q290 140 312 190 L312 436 L88 436 L88 190 Q110 140 100 74 Z",
    details: ["M200 96 L200 436", "M88 240 L312 240", "M88 300 L312 300", "M88 360 L312 360", "M112 250 L176 250 L176 296 L112 296 Z", "M224 250 L288 250 L288 296 L224 296 Z"],
  },
  trousers: {
    body: "M118 58 L282 58 L298 452 L216 458 L200 176 L184 458 L102 452 Z",
    details: ["M118 82 L282 82", "M160 82 L168 200", "M240 82 L232 200", "M200 82 L200 176", "M126 96 Q150 130 152 160"],
  },
  cargo: {
    body: "M116 58 L284 58 L300 440 Q290 458 254 458 L216 458 L200 176 L184 458 L146 458 Q110 458 100 440 Z",
    details: ["M116 82 L284 82", "M200 82 L200 176", "M104 250 L150 250 L154 320 L108 320 Z", "M296 250 L250 250 L246 320 L292 320 Z", "M102 430 L186 434", "M214 434 L298 430"],
  },
  tote: {
    body: "M92 170 L308 170 L322 448 L78 448 Z",
    details: ["M140 170 Q140 60 200 60 Q260 60 260 170", "M156 170 Q156 84 200 84 Q244 84 244 170", "M92 196 L308 196"],
  },
  cap: {
    body: "M96 286 Q100 150 200 142 Q300 150 304 286 Z",
    details: ["M200 142 L200 286", "M150 152 Q130 220 136 286", "M250 152 Q270 220 264 286", "M196 138 Q200 132 204 138"],
    fills: ["M88 280 Q200 262 312 280 Q350 300 356 326 Q200 296 82 312 Q76 292 88 280 Z"],
  },
  scarf: {
    body: "M150 40 L250 40 L262 380 L236 384 L226 120 L178 118 L170 440 L138 440 Z",
    details: ["M150 70 L250 70", "M138 420 L170 420", "M236 360 L262 358"],
  },
};

function luminance(hex: string) {
  const h = hex.replace("#", "");
  const [r, g, b] = [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16) / 255);
  return 0.299 * r + 0.587 * g + 0.114 * b;
}

export function GarmentArt({
  kind,
  color,
  view = "front",
  className,
  title,
}: {
  kind: GarmentKind;
  color: string;
  view?: "front" | "back" | "detail";
  className?: string;
  title: string;
}) {
  const s = SHAPES[kind];
  const dark = luminance(color) < 0.45;
  const line = dark ? "rgba(255,255,255,0.16)" : "rgba(23,23,23,0.18)";
  const bg = dark ? "#ECEAE4" : "#E3E0D8";
  const id = `${kind}-${color.replace("#", "")}-${view}`;
  const viewBox = view === "detail" ? "120 120 160 200" : "0 0 400 500";
  const details = view === "back" ? s.details.slice(-2) : s.details;

  return (
    <svg viewBox={viewBox} className={className} role="img" aria-label={title} preserveAspectRatio="xMidYMid slice">
      <title>{title}</title>
      <defs>
        <linearGradient id={`v-${id}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#fff" stopOpacity={dark ? 0.1 : 0.22} />
          <stop offset="0.55" stopColor="#fff" stopOpacity="0" />
          <stop offset="1" stopColor="#000" stopOpacity={dark ? 0.35 : 0.16} />
        </linearGradient>
        <pattern id={`t-${id}`} width="3" height="3" patternUnits="userSpaceOnUse">
          <path d="M0 3 L3 0" stroke={line} strokeWidth="0.5" />
        </pattern>
      </defs>
      <rect x="-50" y="-50" width="500" height="600" fill={bg} />
      <ellipse cx="200" cy="470" rx="150" ry="10" fill="#171717" opacity="0.07" />
      <g transform={view === "back" ? "translate(400 0) scale(-1 1)" : undefined}>
        <path d={s.body} fill={color} />
        {s.fills?.map((d, i) => <path key={i} d={d} fill={color} />)}
        {s.fills?.map((d, i) => <path key={`f${i}`} d={d} fill={dark ? "#fff" : "#000"} opacity="0.06" />)}
        <path d={s.body} fill={`url(#v-${id})`} />
        {view === "detail" && <path d={s.body} fill={`url(#t-${id})`} />}
        {details.map((d, i) => (
          <path key={i} d={d} fill="none" stroke={line} strokeWidth={view === "detail" ? 1 : 1.6} strokeLinecap="round" strokeDasharray={i % 3 === 2 ? "3 3" : undefined} />
        ))}
      </g>
    </svg>
  );
}
