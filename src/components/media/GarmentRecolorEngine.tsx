"use client";
import { useEffect, useRef, useState } from "react";
import { useInView } from "@/hooks/useInView";
import { usePrefersReducedMotion } from "@/hooks/useMedia";
import { cn } from "@/lib/format";

/**
 * Nivel B — garment recolouring with pre-generated segmentation masks.
 *
 * Input is a "packed" video: top half = footage, bottom half = soft garment
 * mask, so colour and mask are always the same decoded frame. The video is
 * never played: it is seeked to the frame where the morph stopped and shown
 * still, so the garment only moves while a colour change is happening. A WebGL
 * fragment shader keeps the footage's luminance (shadows, folds, seams,
 * texture, light) and only replaces chroma/albedo inside the mask:
 *
 *   shade = clamp(1 + (luma / meanLuma − 1) · k, …)   k = 1 − 0.6 · luma(target)
 *   out   = mix(source, target · shade, mask · amount)
 *
 * Skin, background, hanger, label and zipper are outside the mask and stay
 * untouched. No CSS filter is ever applied to the whole video.
 */

const VERT = `
attribute vec2 p;
varying vec2 uv;
void main(){ uv = vec2((p.x+1.0)*0.5, 1.0-(p.y+1.0)*0.5); gl_Position = vec4(p,0.0,1.0); }`;

const FRAG = `
precision mediump float;
uniform sampler2D tex;
uniform vec3 target;
uniform float amount;
uniform float meanLuma;
uniform vec4 crop; // xy: scale, zw: offset (object-fit: cover)
varying vec2 uv;
void main(){
  vec2 q = uv * crop.xy + crop.zw;
  vec3 c = texture2D(tex, vec2(q.x, q.y * 0.5)).rgb;
  float a = texture2D(tex, vec2(q.x, 0.5 + q.y * 0.5)).r;
  a = smoothstep(0.04, 0.96, a);
  vec3 W = vec3(0.299, 0.587, 0.114);
  float lum = dot(c, W);
  float k = 1.0 - 0.6 * dot(target, W);
  float shade = clamp(1.0 + (lum / max(meanLuma, 0.001) - 1.0) * k, 0.12, 1.0 + 1.4 * k);
  // soft mask edges lean to the flat target colour: no dark/bright fringe
  shade = 1.0 + (shade - 1.0) * smoothstep(0.3, 1.0, a);
  vec3 rec = clamp(target * shade, 0.0, 1.0);
  gl_FragColor = vec4(mix(c, rec, a * amount), 1.0);
}`;

function hexToRgb(hex: string): [number, number, number] {
  const h = hex.replace("#", "");
  return [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16) / 255) as [number, number, number];
}

interface Props {
  src: string;
  meanLuma: number;
  /** target colour (hex) */
  color: string;
  /** 0 → original footage, 1 → fully recoloured. Animated internally. */
  active: boolean;
  /** frame (seconds in the packed video) to show, frozen — the engine never plays */
  time: number;
  /** source aspect (w/h) of one half of the packed frame */
  aspect: number;
  className?: string;
  label: string;
  /** called if WebGL is not available so the parent can fall back to stills */
  onUnsupported?: () => void;
}

export function GarmentRecolorEngine({ src, meanLuma, color, active, time, aspect, className, label, onUnsupported }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const wrapRef = useRef<HTMLDivElement>(null);
  const visible = useInView(wrapRef, "100px");
  const near = useInView(wrapRef, "700px");
  const [armed, setArmed] = useState(false);
  if (near && !armed) setArmed(true);
  const reduced = usePrefersReducedMotion();
  const [failed, setFailed] = useState(false);
  const live = useRef({ amount: 0, color: hexToRgb(color), targetColor: hexToRgb(color), active, dirty: true });

  useEffect(() => {
    live.current.targetColor = hexToRgb(color);
    live.current.active = active;
  }, [color, active]);

  // seek the (paused) packed video to the requested still frame
  useEffect(() => {
    const v = videoRef.current;
    if (!v || !armed) return;
    const go = () => {
      if (Math.abs(v.currentTime - time) > 0.01) v.currentTime = time;
      else live.current.dirty = true;
    };
    const onSeeked = () => (live.current.dirty = true);
    v.addEventListener("seeked", onSeeked);
    if (v.readyState >= 1) go();
    else v.addEventListener("loadedmetadata", go, { once: true });
    return () => {
      v.removeEventListener("seeked", onSeeked);
      v.removeEventListener("loadedmetadata", go);
    };
  }, [time, armed]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const video = videoRef.current;
    if (!canvas || !video || !visible) return;
    live.current.dirty = true;

    const gl = canvas.getContext("webgl", { premultipliedAlpha: false, antialias: false, preserveDrawingBuffer: false });
    if (!gl) {
      setFailed(true);
      onUnsupported?.();
      return;
    }
    const compile = (type: number, srcCode: string) => {
      const s = gl.createShader(type)!;
      gl.shaderSource(s, srcCode);
      gl.compileShader(s);
      return s;
    };
    const prog = gl.createProgram()!;
    gl.attachShader(prog, compile(gl.VERTEX_SHADER, VERT));
    gl.attachShader(prog, compile(gl.FRAGMENT_SHADER, FRAG));
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
      setFailed(true);
      onUnsupported?.();
      return;
    }
    gl.useProgram(prog);
    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    const loc = gl.getAttribLocation(prog, "p");
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    const tex = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    const uTarget = gl.getUniformLocation(prog, "target");
    const uAmount = gl.getUniformLocation(prog, "amount");
    const uMean = gl.getUniformLocation(prog, "meanLuma");
    const uCrop = gl.getUniformLocation(prog, "crop");
    gl.uniform1f(uMean, meanLuma);

    // size canvas to its box (DPR-capped) and compute cover crop on x
    const resize = () => {
      const r = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.max(1, Math.round(r.width * dpr));
      canvas.height = Math.max(1, Math.round(r.height * dpr));
      gl.viewport(0, 0, canvas.width, canvas.height);
      const boxAspect = r.width / Math.max(1, r.height);
      const sx = Math.min(1, boxAspect / aspect);
      const sy = Math.min(1, aspect / boxAspect);
      gl.uniform4f(uCrop, sx, sy, (1 - sx) / 2, (1 - sy) / 2);
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(canvas);

    let raf = 0;
    let last = performance.now();
    let hasFrame = false;
    const draw = (now: number) => {
      const dt = Math.min(0.1, (now - last) / 1000);
      last = now;
      const L = live.current;
      const goal = L.active ? 1 : 0;
      const ease = reduced ? 1 : 1 - Math.pow(0.0015, dt); // ~0.5s settle
      L.amount += (goal - L.amount) * ease;
      L.color = L.color.map((c, i) => c + (L.targetColor[i] - c) * ease) as [number, number, number];
      // idle: nothing visible to recolour → skip all GPU work
      const idle = !L.active && L.amount < 0.002;
      if (idle) {
        raf = requestAnimationFrame(draw);
        return;
      }
      // the frame is still: upload it only when a new one has been seeked
      if (L.dirty && video.readyState >= 2 && !video.seeking) {
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, video);
        hasFrame = true;
        L.dirty = false;
      }
      if (hasFrame) {
        gl.uniform3f(uTarget, L.color[0], L.color[1], L.color[2]);
        gl.uniform1f(uAmount, L.amount);
        gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      }
      raf = requestAnimationFrame(draw);
    };
    raf = requestAnimationFrame(draw);

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      gl.deleteTexture(tex);
      gl.deleteBuffer(buf);
      gl.deleteProgram(prog);
    };
  }, [visible, meanLuma, aspect, reduced, onUnsupported]);

  return (
    <div ref={wrapRef} className={cn("relative h-full w-full", className)}>
      {!failed && <canvas ref={canvasRef} className="absolute inset-0 h-full w-full" role="img" aria-label={label} />}
      <video ref={videoRef} src={armed ? src : undefined} muted playsInline preload="auto" className="pointer-events-none absolute left-0 top-0 h-px w-px opacity-0" aria-hidden="true" />
    </div>
  );
}
