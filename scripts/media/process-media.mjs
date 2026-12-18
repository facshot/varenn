#!/usr/bin/env node
/**
 * VARENN media pipeline.
 *
 *   npm run media
 *
 * - Copies the original Kling renders into media/originals (never modified).
 * - Generates optimised MP4 / WebM versions into public/videos/**.
 * - Generates seek-friendly all-intra versions (every frame is a keyframe)
 *   for the colour-morph player and the scroll-scrubbing cinematic.
 * - Builds the packed colour+mask loop used by the WebGL recolour engine.
 * - Exports posters and product stills (webp) into public/images/**.
 *
 * Requires ffmpeg on PATH and Python 3 with numpy + opencv-python-headless.
 * Outputs are skipped when they already exist; pass --force to rebuild.
 */
import { execFileSync } from "node:child_process";
import { copyFileSync, existsSync, mkdirSync, readdirSync, rmSync, writeFileSync, readFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "../..");
const FORCE = process.argv.includes("--force");
const CACHE = join(ROOT, ".media-cache");
const PUB = join(ROOT, "public");
const ORIG = join(ROOT, "media", "originals");

const SOURCES = {
  tee: { file: "kling_20260728_VIDEO_Seorang_mo_1656_0.mp4", out: "tee-zip-polo.mp4" },
  jacket: { file: "kling_20261021_VIDEO_El_modelo__1707_0.mp4", out: "urban-jacket.mp4" },
  studio: { file: "kling_20260618_VIDEO_Male_model_5725_0.mp4", out: "studio-turn.mp4" },
  // photography for the jacket colours that were not filmed (Level C — real stills)
  jacketArena: { file: "Chaqueta arena con detalles blancos.png", out: "urban-jacket-arena.png" },
  jacketOliva: { file: "Chaqueta exterior verde oliva militar.png", out: "urban-jacket-oliva.png" },
};

const sh = (cmd, args) => execFileSync(cmd, args, { stdio: ["ignore", "ignore", "inherit"] });
const ff = (args) => sh("ffmpeg", ["-v", "error", "-y", ...args]);
const ensure = (p) => mkdirSync(p, { recursive: true });
const todo = (out) => FORCE || !existsSync(out);
const log = (m) => console.log(`  · ${m}`);

const H264 = ["-c:v", "libx264", "-pix_fmt", "yuv420p", "-an", "-movflags", "+faststart"];
const ALL_INTRA = [...H264, "-preset", "slow", "-g", "1", "-keyint_min", "1", "-sc_threshold", "0"];

for (const d of [
  ORIG, CACHE, "videos/tshirt", "videos/jacket", "videos/scroll", "images/products", "images/posters", "masks",
]) ensure(d.startsWith(ROOT) ? d : join(PUB, d));

// 1. originals --------------------------------------------------------------
console.log("1/5 originals");
for (const { file, out } of Object.values(SOURCES)) {
  const dst = join(ORIG, out);
  if (!existsSync(dst)) {
    const src = [join(ROOT, "..", file), join(ORIG, file)].find(existsSync);
    if (!src) throw new Error(`Original not found: ${file} (place it next to the project folder)`);
    copyFileSync(src, dst);
    log(`copied ${file} → media/originals/${out}`);
  }
}
const TEE = join(ORIG, SOURCES.tee.out);
// The Kling renders carry a "KlingAI" watermark in the bottom-right corner
// (located per source with a static-bright-pixel scan). Every output is
// cropped above it: plain crop, no blur/inpaint, so nothing smears.
// tee: 18px black letterbox at the top (cropdetect) + 4px safety; watermark from y≈1061
const TEE_CROP = "crop=824:1032:0:22";
const JACKET = join(ORIG, SOURCES.jacket.out);
// jacket: watermark at y 1684–1722
const JACKET_CROP = "crop=1180:1676:0:0";
// studio: watermark at y 1851–1886
const STUDIO_CROP = "crop=1080:1840:0:0";

// 2. tee ---------------------------------------------------------------------
console.log("2/5 t-shirt");
const teeSeek = (w, name) => {
  const out = join(PUB, "videos/tshirt", name);
  if (todo(out)) { ff(["-i", TEE, "-vf", `${TEE_CROP},scale=${w}:-2:flags=lanczos`, ...ALL_INTRA, "-crf", "24", out]); log(name); }
};
teeSeek(720, "tee-morph-720.mp4");
teeSeek(480, "tee-morph-480.mp4");

const still = (input, frame, out, vf = "") => {
  if (!todo(out)) return;
  const filters = [`select=eq(n\\,${frame})`, vf].filter(Boolean).join(",");
  ff(["-i", input, "-vf", filters, "-frames:v", "1", "-c:v", "libwebp", "-quality", "82", out]);
  log(out.replace(PUB, "public"));
};
const TEE_HOLDS = { marron: 13, bordo: 43, marino: 66, blanco: 90 };
for (const [c, f] of Object.entries(TEE_HOLDS)) {
  still(TEE, f, join(PUB, "images/posters", `tee-${c}.webp`), `${TEE_CROP},scale=720:-2`);
  still(TEE, f, join(PUB, "images/products", `zip-polo-${c}.webp`), `${TEE_CROP},scale=800:-2`);
}

// 3. recolour pack (Nivel B) -------------------------------------------------
console.log("3/5 garment mask + recolour pack");
const packOut = join(PUB, "masks", "tee-marino-packed.mp4");
const statsOut = join(PUB, "masks", "tee-marino-packed.json");
const RECOLOR = { "171717": "negro", B8B8B8: "gris", D8CDBE: "arena", "555D4C": "oliva" };
if (todo(packOut) || todo(statsOut)) {
  const frames = join(CACHE, "tee-frames");
  const packed = join(CACHE, "tee-packed");
  rmSync(packed, { recursive: true, force: true });
  ensure(frames);
  if (FORCE) rmSync(frames, { recursive: true, force: true });
  ensure(frames);
  if (readdirSync(frames).length < 97) ff(["-i", TEE, "-vf", TEE_CROP, "-fps_mode", "passthrough", "-start_number", "0", join(frames, "f%03d.png")]);
  const stillDir = join(CACHE, "tee-recolor");
  sh("python", [
    "-I", join(ROOT, "scripts/media/garment_mask.py"),
    "--frames", frames, "--start", "60", "--end", "74", "--out", packed, "--width", "640", "--stats", statsOut,
    "--stills", Object.entries(RECOLOR).map(([h, n]) => `${h}:${n}`).join(","), "--still-frame", "66", "--still-dir", stillDir,
  ]);
  ff(["-framerate", "18", "-i", join(packed, "p%03d.png"), ...H264, "-preset", "slow", "-crf", "20", "-g", "14", packOut]);
  log("masks/tee-marino-packed.mp4");
  for (const n of Object.values(RECOLOR)) {
    ff(["-i", join(stillDir, `${n}.png`), "-vf", "scale=800:-2", "-c:v", "libwebp", "-quality", "82", join(PUB, "images/products", `zip-polo-${n}.webp`)]);
    ff(["-i", join(stillDir, `${n}.png`), "-vf", "scale=720:-2", "-c:v", "libwebp", "-quality", "82", join(PUB, "images/posters", `tee-${n}.webp`)]);
    log(`recoloured still ${n}`);
  }
  const stats = JSON.parse(readFileSync(statsOut, "utf8"));
  log(`meanLuma=${stats.meanLuma}`);
}

// 4. jacket ------------------------------------------------------------------
console.log("4/5 jacket");
const jk = (name, args) => {
  const out = join(PUB, "videos/jacket", name);
  if (todo(out)) { ff(["-i", JACKET, ...args.map((a) => (a.startsWith("scale=") ? `${JACKET_CROP},${a}` : a)), out]); log(name); }
};
jk("urban-jacket-1080.mp4", ["-vf", "scale=1080:-2:flags=lanczos", ...H264, "-preset", "slow", "-crf", "23", "-g", "24"]);
jk("urban-jacket-720.mp4", ["-vf", "scale=720:-2:flags=lanczos", ...H264, "-preset", "slow", "-crf", "25", "-g", "24"]);
jk("urban-jacket-1080.webm", ["-vf", "scale=1080:-2", "-c:v", "libvpx-vp9", "-b:v", "0", "-crf", "34", "-row-mt", "1", "-an"]);

still(JACKET, 0, join(PUB, "images/posters", "jacket-start.webp"), `${JACKET_CROP},scale=1080:-2`);
still(JACKET, 60, join(PUB, "images/posters", "jacket-mid.webp"), `${JACKET_CROP},scale=1080:-2`);
still(JACKET, 0, join(PUB, "images/products", "urban-jacket-front.webp"), "crop=1180:1475:0:0,scale=800:-2");
still(JACKET, 70, join(PUB, "images/products", "urban-jacket-walk.webp"), "crop=1180:1475:0:80,scale=800:-2");
still(JACKET, 115, join(PUB, "images/products", "urban-jacket-detail.webp"), "crop=900:1125:140:420,scale=800:-2");
still(JACKET, 118, join(PUB, "images/products", "urban-jacket-zip.webp"), "crop=560:700:420:520,scale=800:-2");
still(JACKET, 10, join(PUB, "images/products", "chino-arena-front.webp"), "crop=816:1020:142:656,scale=800:-2");
still(JACKET, 50, join(PUB, "images/products", "chino-arena-walk.webp"), "crop=816:1020:212:656,scale=800:-2");

// 4b. studio turn (scroll-scrubbed opening) ----------------------------------
console.log("4b/5 studio turn");
const STUDIO = join(ORIG, SOURCES.studio.out);
const scrub = (w, name, crf) => {
  const out = join(PUB, "videos/scroll", name);
  if (todo(out)) { ff(["-i", STUDIO, "-vf", `${STUDIO_CROP},scale=${w}:-2:flags=lanczos`, ...ALL_INTRA, "-crf", String(crf), out]); log(`scroll/${name}`); }
};
scrub(720, "studio-turn-720.mp4", 24);
scrub(480, "studio-turn-480.mp4", 25);
still(STUDIO, 0, join(PUB, "images/posters", "studio-back.webp"), `${STUDIO_CROP},scale=1080:-2`);
still(STUDIO, 110, join(PUB, "images/posters", "studio-front.webp"), `${STUDIO_CROP},scale=1080:-2`);
still(STUDIO, 110, join(PUB, "images/products", "flame-fleece-front.webp"), "crop=1080:1350:0:230,scale=800:-2");
still(STUDIO, 0, join(PUB, "images/products", "flame-fleece-back.webp"), "crop=1080:1350:0:230,scale=800:-2");
still(STUDIO, 60, join(PUB, "images/products", "flame-fleece-turn.webp"), "crop=1080:1350:0:230,scale=800:-2");
still(STUDIO, 110, join(PUB, "images/products", "flame-fleece-detail.webp"), "crop=640:800:220:640,scale=800:-2");

// 4c. jacket colour photography ---------------------------------------------
// the PNGs are screen captures: the photo spans x≈50–1130, side bars are UI
console.log("4c/5 jacket colour stills");
for (const color of ["arena", "oliva"]) {
  const src = join(ORIG, `urban-jacket-${color}.png`);
  still(src, 0, join(PUB, "images/products", `urban-jacket-${color}-front.webp`), "crop=1064:1330:58:0,scale=800:-2");
  still(src, 0, join(PUB, "images/products", `urban-jacket-${color}-detail.webp`), "crop=560:700:420:260,scale=800:-2");
  // same framing as the campaign film (1180:1756) for the crossfade over the video
  still(src, 0, join(PUB, "images/posters", `jacket-${color}.webp`), "crop=896:1333:182:0");
}
// black in the same pose as the photos (only the film has black, in another
// pose): recoloured from the olive photo with the garment mask, so the three
// stills of the campaign crossfade without a jump
const negroPhoto = join(CACHE, "urban-jacket-negro-from-oliva.png");
if (todo(negroPhoto)) {
  sh("python", ["-I", join(ROOT, "scripts/media/recolor_still.py"), join(ORIG, "urban-jacket-oliva.png"), negroPhoto, "1C1C1C",
    "--hue-min", "25", "--hue-max", "55", "--keep-frac", "0.3", "--sat-min", "40"]);
  log(".media-cache/urban-jacket-negro-from-oliva.png");
}
still(negroPhoto, 0, join(PUB, "images/posters", "jacket-negro.webp"), "crop=896:1333:182:0");

// 5. manifest ----------------------------------------------------------------
console.log("5/5 manifest");
writeFileSync(
  join(PUB, "videos", "manifest.json"),
  JSON.stringify({ generatedAt: new Date().toISOString(), note: "Generated by scripts/media/process-media.mjs" }, null, 2),
);
console.log("done.");
