// The canvas behind every scene: the theme's background, its two lights drifting (never still), a faint dot
// grid sliding slowly, live film grain and a vignette. Plus Flash, a burst of light over a cut.
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { noise2D } from "@remotion/noise";
import { useLayout } from "../engine/layout";
import { useTheme } from "./theme";

/** `glow` 0→1+ sets how bright the lights are (animate it over the film for the story's energy) */
export function Backdrop({ glow = 1, grid = true, grain = true }: { glow?: number; grid?: boolean; grain?: boolean }) {
  const f = useCurrentFrame();
  const t = useTheme();
  const { width, height, u } = useLayout();
  const size = Math.max(width, height) * 0.55;
  const ax = noise2D("ax", f / 260, 0) * 220 * u;
  const ay = noise2D("ay", f / 300, 0) * 140 * u;
  const bx = noise2D("bx", f / 280, 1) * 260 * u;
  const by = noise2D("by", f / 320, 1) * 160 * u;
  const breathe = 1 + Math.sin(f / 26) * 0.04;
  const dot = t.dark ? "rgba(255,255,255,0.09)" : "rgba(21,23,28,0.10)";
  const grid38 = 38 * u;
  return (
    <AbsoluteFill style={{ background: t.bg, overflow: "hidden" }}>
      <div style={{ position: "absolute", left: width * 0.12 + ax, top: -size * 0.25 + ay, width: size, height: size, borderRadius: 999, background: t.glow[0], opacity: (t.dark ? 0.45 : 0.18) * glow, filter: `blur(${160 * u}px)`, transform: `scale(${breathe})` }} />
      <div style={{ position: "absolute", right: width * 0.05 + bx, bottom: -size * 0.3 + by, width: size * 0.9, height: size * 0.9, borderRadius: 999, background: t.glow[1], opacity: (t.dark ? 0.22 : 0.14) * glow, filter: `blur(${170 * u}px)` }} />
      {grid && (
        <div
          style={{
            position: "absolute",
            inset: -40,
            opacity: 0.7,
            backgroundImage: `radial-gradient(${dot} ${1.2 * u}px, transparent ${1.6 * u}px)`,
            backgroundSize: `${grid38}px ${grid38}px`,
            backgroundPosition: `${(f * 0.25) % grid38}px ${(f * 0.12) % grid38}px`,
            maskImage: "radial-gradient(70% 70% at 50% 50%, black 20%, transparent 85%)",
            WebkitMaskImage: "radial-gradient(70% 70% at 50% 50%, black 20%, transparent 85%)",
          }}
        />
      )}
      {grain && <Grain opacity={t.dark ? 0.055 : 0.035} />}
      <AbsoluteFill style={{ background: `radial-gradient(110% 85% at 50% 50%, transparent 55%, ${t.dark ? "rgba(0,0,0,0.6)" : "rgba(21,23,28,0.07)"} 100%)` }} />
    </AbsoluteFill>
  );
}

/** Film grain: SVG turbulence with a new seed each frame, very faint */
export function Grain({ opacity = 0.055 }: { opacity?: number }) {
  const f = useCurrentFrame();
  const id = `grain${f % 8}`;
  return (
    <AbsoluteFill style={{ opacity, mixBlendMode: "overlay", pointerEvents: "none" }}>
      <svg width="100%" height="100%">
        <filter id={id}>
          <feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves={2} seed={f % 8} stitchTiles="stitch" />
          <feColorMatrix type="saturate" values="0" />
        </filter>
        <rect width="100%" height="100%" filter={`url(#${id})`} />
      </svg>
    </AbsoluteFill>
  );
}

/** A burst of light over a cut: peaks in 2 frames, fades over `dur` */
export function Flash({ at, dur = 10, color, strength = 0.8 }: { at: number; dur?: number; color?: string; strength?: number }) {
  const f = useCurrentFrame();
  const t = useTheme();
  const c = color ?? (t.dark ? "#ffffff" : t.accentSoft);
  const k = f - at;
  if (k < 0 || k > dur) return null;
  const o = strength * (k < 2 ? k / 2 : 1 - (k - 2) / (dur - 2));
  return <AbsoluteFill style={{ background: `radial-gradient(60% 60% at 50% 50%, ${c} 0%, transparent 75%)`, opacity: o, mixBlendMode: t.dark ? "screen" : "normal", pointerEvents: "none" }} />;
}
