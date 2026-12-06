// The canvas behind every scene: near-black with Prodo's blue light (as on the login page's brand panel),
// a faint dot grid, live film grain and a vignette. Its glow breathes with the film (see Film.tsx).
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { noise2D } from "@remotion/noise";
import { DARK } from "../theme";

export function Backdrop({ glow, grid = 1 }: { glow: number; grid?: number }) {
  const f = useCurrentFrame();
  // Slow drift: two lights wandering, never still
  const ax = noise2D("ax", f / 260, 0) * 220;
  const ay = noise2D("ay", f / 300, 0) * 140;
  const bx = noise2D("bx", f / 280, 1) * 260;
  const by = noise2D("by", f / 320, 1) * 160;
  const breathe = 1 + Math.sin(f / 26) * 0.04;
  return (
    <AbsoluteFill style={{ background: `radial-gradient(120% 90% at 50% 45%, #0c0f1d 0%, ${DARK.bg} 62%, #040508 100%)`, overflow: "hidden" }}>
      <div style={{ position: "absolute", left: 260 + ax, top: 60 + ay, width: 980, height: 980, borderRadius: 999, background: DARK.glow, opacity: 0.5 * glow, filter: "blur(160px)", transform: `scale(${breathe})` }} />
      <div style={{ position: "absolute", right: 120 + bx, bottom: -260 + by, width: 860, height: 860, borderRadius: 999, background: DARK.accent, opacity: 0.2 * glow, filter: "blur(170px)" }} />
      <div
        style={{
          position: "absolute",
          inset: -40,
          opacity: 0.55 * grid,
          backgroundImage: "radial-gradient(rgba(255,255,255,0.09) 1.2px, transparent 1.6px)",
          backgroundSize: "38px 38px",
          backgroundPosition: `${(f * 0.25) % 38}px ${(f * 0.12) % 38}px`,
          maskImage: "radial-gradient(70% 70% at 50% 50%, black 20%, transparent 85%)",
          WebkitMaskImage: "radial-gradient(70% 70% at 50% 50%, black 20%, transparent 85%)",
        }}
      />
      <Grain />
      <AbsoluteFill style={{ background: "radial-gradient(110% 85% at 50% 50%, transparent 55%, rgba(0,0,0,0.62) 100%)" }} />
    </AbsoluteFill>
  );
}

/** Film grain: SVG turbulence with a new seed each frame, very faint */
export function Grain({ opacity = 0.055 }: { opacity?: number }) {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ opacity, mixBlendMode: "overlay", pointerEvents: "none" }}>
      <svg width="100%" height="100%">
        <filter id={`grain${f % 8}`}>
          <feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves={2} seed={f % 8} stitchTiles="stitch" />
          <feColorMatrix type="saturate" values="0" />
        </filter>
        <rect width="100%" height="100%" filter={`url(#grain${f % 8})`} />
      </svg>
    </AbsoluteFill>
  );
}

/** A flash of light over a cut: peaks fast, fades over `dur` frames */
export function Flash({ at, dur = 10, color = "#ffffff", strength = 0.85 }: { at: number; dur?: number; color?: string; strength?: number }) {
  const f = useCurrentFrame();
  const t = f - at;
  if (t < 0 || t > dur) return null;
  const o = strength * (t < 2 ? t / 2 : 1 - (t - 2) / (dur - 2));
  return <AbsoluteFill style={{ background: `radial-gradient(60% 60% at 50% 50%, ${color} 0%, ${color}00 75%)`, opacity: o, mixBlendMode: "screen", pointerEvents: "none" }} />;
}

/** Version 2's canvas: the app's light page, with soft blue and coral light drifting across it */
export function LightBackdrop({ glow }: { glow: number }) {
  const f = useCurrentFrame();
  const ax = noise2D("lax", f / 260, 0) * 240;
  const ay = noise2D("lay", f / 300, 0) * 150;
  const bx = noise2D("lbx", f / 280, 1) * 260;
  const by = noise2D("lby", f / 320, 1) * 160;
  return (
    <AbsoluteFill style={{ background: "radial-gradient(120% 95% at 50% 40%, #ffffff 0%, #f5f6f8 55%, #eaedf4 100%)", overflow: "hidden" }}>
      <div style={{ position: "absolute", left: 180 + ax, top: -120 + ay, width: 1000, height: 1000, borderRadius: 999, background: "#9aa8ff", opacity: 0.3 * glow, filter: "blur(180px)" }} />
      <div style={{ position: "absolute", right: 60 + bx, bottom: -320 + by, width: 900, height: 900, borderRadius: 999, background: "#ffb8a3", opacity: 0.2 * glow, filter: "blur(190px)" }} />
      <div
        style={{
          position: "absolute",
          inset: -40,
          opacity: 0.8,
          backgroundImage: "radial-gradient(rgba(21,23,28,0.10) 1.2px, transparent 1.6px)",
          backgroundSize: "38px 38px",
          backgroundPosition: `${(f * 0.25) % 38}px ${(f * 0.12) % 38}px`,
          maskImage: "radial-gradient(70% 70% at 50% 50%, black 15%, transparent 85%)",
          WebkitMaskImage: "radial-gradient(70% 70% at 50% 50%, black 15%, transparent 85%)",
        }}
      />
      <AbsoluteFill style={{ opacity: 0.035, mixBlendMode: "multiply" }}>
        <svg width="100%" height="100%">
          <filter id={`lgrain${f % 8}`}>
            <feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves={2} seed={f % 8} stitchTiles="stitch" />
            <feColorMatrix type="saturate" values="0" />
          </filter>
          <rect width="100%" height="100%" filter={`url(#lgrain${f % 8})`} />
        </svg>
      </AbsoluteFill>
      <AbsoluteFill style={{ background: "radial-gradient(110% 85% at 50% 50%, transparent 60%, rgba(21,23,28,0.07) 100%)" }} />
    </AbsoluteFill>
  );
}

/** A soft bloom of light over a cut on the light canvas */
export function Bloom({ at, dur = 14, color = "#c9d1ff", strength = 0.75 }: { at: number; dur?: number; color?: string; strength?: number }) {
  const f = useCurrentFrame();
  const t = f - at;
  if (t < 0 || t > dur) return null;
  const o = strength * (t < 2 ? t / 2 : 1 - (t - 2) / (dur - 2));
  return <AbsoluteFill style={{ background: `radial-gradient(55% 55% at 50% 50%, ${color} 0%, ${color}00 70%)`, opacity: o, pointerEvents: "none" }} />;
}
