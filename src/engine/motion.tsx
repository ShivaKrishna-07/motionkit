// The motion toolkit. Everything moves from useCurrentFrame() (CSS animations and transitions don't render),
// with the eases and springs every scene shares, so a whole film moves as one system.
import { useId, type CSSProperties, type ReactNode } from "react";
import { Easing, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { FPS } from "./timeline.js";

// Easing: a fast expo-out for entrances, a gentle in-out for camera moves, an accelerate for exits, a hard
// decelerate for things that arrive and settle
export const OUT = Easing.bezier(0.16, 1, 0.3, 1);
export const GLIDE = Easing.bezier(0.45, 0, 0.55, 1);
export const IN = Easing.bezier(0.3, 0, 0.8, 0.15);
export const DECEL = Easing.bezier(0.05, 0.7, 0.1, 1);

export const CLAMP = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

/** 0→1 from `start` over `dur` frames */
export const prog = (f: number, start: number, dur: number, easing: (t: number) => number = OUT) =>
  interpolate(f, [start, start + dur], [0, 1], { ...CLAMP, easing });

export const mix = (a: number, b: number, t: number) => a + (b - a) * t;

/** A spring from `start`; damping 200 glides with no bounce, lower bounces */
export const spr = (f: number, start: number, config: { damping?: number; stiffness?: number; mass?: number } = { damping: 200 }) =>
  spring({ frame: f - start, fps: FPS, config });

/** Seconds → frames */
export const sec = (s: number) => Math.round(s * FPS);

type Look = { opacity: number; y: number; x: number; scale: number; blur: number };

/** The house entrance: up from 36 px below, 0.92 → 1, blur 8 → 0, in about 14 frames */
export function enter(f: number, start: number, o: Partial<{ y: number; x: number; scale: number; blur: number; dur: number }> = {}): Look {
  const t = prog(f, start, o.dur ?? 14);
  return { opacity: Math.min(1, t * 1.7), y: mix(o.y ?? 36, 0, t), x: mix(o.x ?? 0, 0, t), scale: mix(o.scale ?? 0.92, 1, t), blur: mix(o.blur ?? 8, 0, t) };
}

/** The house exit: in the last frames, 1 → 0.95, blur 0 → 6, fade */
export function exit(f: number, end: number, o: Partial<{ dur: number; y: number; scale: number }> = {}): Look {
  const dur = o.dur ?? 10;
  const t = prog(f, end - dur, dur, IN);
  return { opacity: 1 - t, y: mix(0, o.y ?? 0, t), x: 0, scale: mix(1, o.scale ?? 0.95, t), blur: t * 6 };
}

/** Both at once: an element that comes in and later leaves */
export const both = (a: Look, b: Look): Look => ({ opacity: a.opacity * b.opacity, y: a.y + b.y, x: a.x + b.x, scale: a.scale * b.scale, blur: a.blur + b.blur });

export const css = (l: Look, extra: CSSProperties = {}): CSSProperties => ({
  opacity: l.opacity,
  transform: `translate3d(${l.x}px, ${l.y}px, 0) scale(${l.scale})`,
  filter: l.blur > 0.05 ? `blur(${l.blur}px)` : undefined,
  ...extra,
});

/** Directional (horizontal) motion blur through an SVG filter, for whips */
export function BlurX({ amount, children, style }: { amount: number; children: ReactNode; style?: CSSProperties }) {
  const id = useId().replace(/:/g, "");
  return (
    <>
      <svg width={0} height={0} style={{ position: "absolute" }}>
        <filter id={`bx${id}`} x="-20%" y="-5%" width="140%" height="110%">
          <feGaussianBlur stdDeviation={`${Math.max(0, amount)} 0`} />
        </filter>
      </svg>
      <div style={{ position: "absolute", inset: 0, filter: amount > 0.3 ? `url(#bx${id})` : undefined, ...style }}>{children}</div>
    </>
  );
}

/** Words spoken in the voice-over, each rising as it is said */
export function SpokenWords({
  words,
  style,
  accent = [],
  accentColor,
  lead = 1,
  rise = 30,
}: {
  words: { word: string; start: number }[];
  style?: CSSProperties;
  accent?: number[];
  accentColor?: string;
  lead?: number;
  rise?: number;
}) {
  const f = useCurrentFrame();
  return (
    <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "center", columnGap: "0.26em", ...style }}>
      {words.map((w, i) => {
        const l = enter(f, Math.round(w.start * FPS) - lead, { y: rise, scale: 0.94, dur: 13 });
        return (
          <span key={i} style={{ display: "inline-block", ...css(l), color: accent.includes(i) ? accentColor : undefined }}>
            {w.word}
          </span>
        );
      })}
    </div>
  );
}

/** Typed text: n characters shown by frame */
export function typed(text: string, f: number, start: number, perChar = 2) {
  const n = Math.max(0, Math.min(text.length, Math.floor((f - start) / perChar)));
  return text.slice(0, n);
}

/** A number counting up, eased out, with tabular digits */
export function count(f: number, start: number, dur: number, to: number) {
  return to * prog(f, start, dur, Easing.out(Easing.cubic));
}

export const useFrame = () => {
  const f = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  return { f, total: durationInFrames };
};

/** A 3D stage: perspective on the outside, the camera's turn and push on the inside */
export function Stage({
  children,
  rx = 0,
  ry = 0,
  rz = 0,
  x = 0,
  y = 0,
  scale = 1,
  perspective = 1800,
  style,
}: {
  children: ReactNode;
  rx?: number;
  ry?: number;
  rz?: number;
  x?: number;
  y?: number;
  scale?: number;
  perspective?: number;
  style?: CSSProperties;
}) {
  return (
    <div style={{ position: "absolute", inset: 0, perspective, perspectiveOrigin: "50% 50%", ...style }}>
      <div style={{ position: "absolute", inset: 0, transformStyle: "preserve-3d", transform: `translate3d(${x}px, ${y}px, 0) rotateX(${rx}deg) rotateY(${ry}deg) rotateZ(${rz}deg) scale(${scale})` }}>{children}</div>
    </div>
  );
}
