// Prep's pieces, rebuilt from the app so they animate: the paper canvas, the P mark and wordmark, the highlighter,
// cards and black pill badges as the app draws them, the app's window and navbar, a phone, and the camera every
// scene sits in (its entrance and exit paired with the next scene's, and a slow push so nothing is ever still).
import type { CSSProperties, ReactNode } from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { noise2D } from "@remotion/noise";
import type { LucideIcon } from "lucide-react";
import { Grain } from "../../kit/Backdrop";
import { BlurX, CLAMP, GLIDE, IN, mix, prog } from "../../engine/motion";
import { P } from "./theme";

/** The canvas: warm paper with faint ruled lines drifting up, a soft warm light that wanders, grain, a vignette */
export function Paper() {
  const f = useCurrentFrame();
  const gap = 58;
  const ax = noise2D("pa", f / 320, 0) * 260;
  const ay = noise2D("pb", f / 360, 0) * 160;
  return (
    <AbsoluteFill style={{ background: P.paper, overflow: "hidden" }}>
      <div style={{ position: "absolute", left: 260 + ax, top: -420 + ay, width: 1200, height: 1100, borderRadius: 999, background: "#FFF1C9", opacity: 0.55, filter: "blur(170px)" }} />
      <div style={{ position: "absolute", right: -200 - ax * 0.6, bottom: -500 - ay, width: 1100, height: 1000, borderRadius: 999, background: "#FFFFFF", opacity: 0.9, filter: "blur(150px)" }} />
      <AbsoluteFill
        style={{
          backgroundImage: `repeating-linear-gradient(to bottom, transparent 0px, transparent ${gap - 2}px, ${P.rule} ${gap - 2}px, ${P.rule} ${gap}px)`,
          backgroundPosition: `0px ${-((f * 0.3) % gap)}px`,
          maskImage: "radial-gradient(75% 70% at 50% 50%, black 30%, transparent 92%)",
          WebkitMaskImage: "radial-gradient(75% 70% at 50% 50%, black 30%, transparent 92%)",
        }}
      />
      <Grain opacity={0.03} />
      <AbsoluteFill style={{ background: "radial-gradient(115% 90% at 50% 45%, transparent 58%, rgba(70,58,30,0.08) 100%)" }} />
    </AbsoluteFill>
  );
}

/** Prep's mark: a black square with a white P */
export function Mark({ size = 120, p = 1, style }: { size?: number; /** how much of the P shows, 0→1 */ p?: number; style?: CSSProperties }) {
  return (
    <div style={{ width: size, height: size, borderRadius: size * 0.24, background: P.ink, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0, ...style }}>
      <span style={{ fontFamily: P.font, fontWeight: 800, fontSize: size * 0.64, color: "#fff", letterSpacing: "-0.04em", lineHeight: 1, opacity: p, transform: `translateY(${size * 0.01}px) scale(${mix(0.6, 1, p)})` }}>P</span>
    </div>
  );
}

/** The wordmark: "Prep" in Inter ExtraBold */
export const Wordmark = ({ size = 64, style }: { size?: number; style?: CSSProperties }) => (
  <span style={{ fontFamily: P.font, fontWeight: 800, fontSize: size, letterSpacing: "-0.045em", lineHeight: 1, color: P.ink, ...style }}>Prep</span>
);

/**
 * The lockup: the mark opening from the small square a scene folded into (`open`, a springy 0→1 that may
 * overshoot), the P showing (`p`), and the wordmark sliding out beside it (`name`). Centred on its own box.
 */
export function Lockup({ open, p, name, from = 64, mark = 220, word = 214, wordW = 480, gap = 44 }: { open: number; p: number; name: number; from?: number; mark?: number; word?: number; wordW?: number; gap?: number }) {
  return (
    <div style={{ display: "flex", alignItems: "center", width: mark + (gap + wordW) * name, height: mark }}>
      <div style={{ width: mark, height: mark, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
        <Mark size={mix(from, mark, open)} p={p} style={{ boxShadow: `0 ${30 * open}px ${60 * open}px rgba(0,0,0,${0.18 * Math.min(1, open)})` }} />
      </div>
      <div style={{ width: (gap + wordW) * name, overflow: "hidden", flexShrink: 0, display: "flex", justifyContent: "flex-end" }}>
        <Wordmark size={word} style={{ width: wordW, display: "block", opacity: name, transform: `translateX(${mix(-60, 0, name)}px)` }} />
      </div>
    </div>
  );
}

/** A centred line whose words rise into place as they're spoken (`times[i]` is word i's frame); `render` may dress one */
export function Said({ words, times, f, render, style }: { words: string[]; times: number[]; f: number; render?: (w: string, i: number) => ReactNode; style?: CSSProperties }) {
  return (
    <div style={{ display: "flex", justifyContent: "center", gap: "0.25em", fontFamily: P.font, ...style }}>
      {words.map((w, i) => {
        const t = prog(f, times[i] - 2, 12);
        return (
          <span key={i} style={{ display: "inline-block", opacity: Math.min(1, t * 1.8), transform: `translateY(${mix(0.38, 0, t)}em)`, filter: t < 1 ? `blur(${(1 - t) * 9}px)` : undefined }}>
            {render ? render(w, i) : w}
          </span>
        );
      })}
    </div>
  );
}

/** A highlighter stroke behind words, swept left to right as k goes 0→1 */
export function Marker({ children, k, color = P.yellow, style }: { children: ReactNode; k: number; color?: string; style?: CSSProperties }) {
  return (
    <span style={{ position: "relative", display: "inline-block", isolation: "isolate", ...style }}>
      <span
        style={{
          position: "absolute",
          left: "-0.09em",
          right: "-0.09em",
          top: "0.36em",
          bottom: "0.02em",
          background: color,
          borderRadius: "0.1em 0.18em 0.12em 0.2em",
          transform: `scaleX(${k}) rotate(-0.8deg)`,
          transformOrigin: "left center",
          zIndex: -1,
          opacity: k > 0 ? 0.95 : 0,
        }}
      />
      {children}
    </span>
  );
}

/** The highlighter's sweep for a word at frame `at` */
export const sweep = (f: number, at: number, dur = 9) => prog(f, at, dur, GLIDE);

/** A card as the app draws it: white, a hairline border, the app's shadow */
export function Card({ children, pad = 24, radius = P.radius, style }: { children?: ReactNode; pad?: number; radius?: number; style?: CSSProperties }) {
  return <div style={{ background: P.card, borderRadius: radius, border: `1px solid ${P.line}`, boxShadow: P.shadow, padding: pad, fontFamily: P.font, color: P.ink, ...style }}>{children}</div>;
}

/** The app's icon box: a sunken square with a hairline border */
export function IconBox({ icon: Icon, size = 56, style }: { icon: LucideIcon; size?: number; style?: CSSProperties }) {
  return (
    <div style={{ width: size, height: size, borderRadius: size * 0.22, background: P.sunken, border: `1px solid ${P.line}`, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0, ...style }}>
      <Icon size={size * 0.5} color={P.ink} strokeWidth={1.9} />
    </div>
  );
}

/** A black pill badge, as on the app's PYQs ("4×") */
export function Badge({ children, size = 22, tone = "ink", style }: { children: ReactNode; size?: number; tone?: "ink" | "soft"; style?: CSSProperties }) {
  const ink = tone === "ink";
  return (
    <span
      style={{
        display: "inline-flex",
        alignItems: "center",
        gap: size * 0.3,
        background: ink ? P.ink : P.sunken,
        color: ink ? "#fff" : P.ink,
        border: ink ? "none" : `1px solid ${P.line}`,
        borderRadius: 999,
        padding: `${size * 0.22}px ${size * 0.62}px`,
        fontFamily: P.font,
        fontWeight: 700,
        fontSize: size,
        lineHeight: 1.1,
        letterSpacing: "-0.01em",
        whiteSpace: "nowrap",
        fontVariantNumeric: "tabular-nums",
        ...style,
      }}
    >
      {children}
    </span>
  );
}

/** The app's navbar: the mark and wordmark, its links, an avatar */
export function NavBar({ scale = 1 }: { scale?: number }) {
  const s = scale;
  return (
    <div style={{ height: 76 * s, display: "flex", alignItems: "center", padding: `0 ${34 * s}px`, borderBottom: `1px solid ${P.line}`, background: "#fff", fontFamily: P.font, flexShrink: 0 }}>
      <Mark size={40 * s} />
      <Wordmark size={30 * s} style={{ marginLeft: 12 * s }} />
      <div style={{ flex: 1 }} />
      {["Home", "Chatbot", "Analyze"].map((l, i) => (
        <span key={l} style={{ fontSize: 21 * s, fontWeight: i === 0 ? 700 : 500, color: i === 0 ? P.ink : P.muted, marginLeft: 34 * s }}>
          {l}
        </span>
      ))}
      <div style={{ width: 40 * s, height: 40 * s, borderRadius: 999, background: "#E9E6DF", marginLeft: 34 * s, border: `1px solid ${P.line}` }} />
    </div>
  );
}

/** A browser window around the app: light chrome, three quiet dots, then the app's navbar and the page */
export function Window({ width, height, children, nav = true, style }: { width: number; height: number; children: ReactNode; nav?: boolean; style?: CSSProperties }) {
  return (
    <div style={{ width, height, background: "#fff", borderRadius: 20, boxShadow: P.lift, overflow: "hidden", display: "flex", flexDirection: "column", fontFamily: P.font, color: P.ink, ...style }}>
      <div style={{ height: 44, display: "flex", alignItems: "center", gap: 9, padding: "0 20px", background: "#F7F7F5", borderBottom: `1px solid ${P.line}`, flexShrink: 0 }}>
        {[0, 1, 2].map((i) => (
          <div key={i} style={{ width: 13, height: 13, borderRadius: 99, background: "#DDDBD6" }} />
        ))}
      </div>
      {nav && <NavBar />}
      <div style={{ flex: 1, position: "relative", overflow: "hidden" }}>{children}</div>
    </div>
  );
}

/** A phone: a black frame, a white screen, the island */
export function Phone({ width = 420, children, style }: { width?: number; children: ReactNode; style?: CSSProperties }) {
  const h = width * 2.06;
  return (
    <div style={{ width, height: h, borderRadius: width * 0.15, background: "#121212", padding: width * 0.032, boxShadow: "0 50px 90px rgba(20,20,20,0.22), 0 14px 30px rgba(20,20,20,0.14)", flexShrink: 0, ...style }}>
      <div style={{ position: "relative", width: "100%", height: "100%", borderRadius: width * 0.12, background: "#fff", overflow: "hidden", fontFamily: P.font, color: P.ink }}>
        {children}
        <div style={{ position: "absolute", top: width * 0.035, left: "50%", width: width * 0.3, height: width * 0.085, marginLeft: -width * 0.15, borderRadius: 999, background: "#121212" }} />
      </div>
    </div>
  );
}

/** A click's ring in ink, spreading from (x, y); `k` 0→1 */
export function Ring({ x, y, k }: { x: number; y: number; k: number }) {
  if (k <= 0 || k >= 1) return null;
  const r = 38;
  return <div style={{ position: "absolute", left: x - r, top: y - r, width: 2 * r, height: 2 * r, borderRadius: 999, border: `3px solid ${P.ink}`, opacity: (1 - k) * 0.6, transform: `scale(${0.3 + k * 1.3})`, zIndex: 49 }} />;
}

export type Move = "whipL" | "whipUp" | "zoom" | "zoomOut" | "rise" | "fade" | "none";

/**
 * The camera a scene sits in. Its entrance and exit pair with the scenes either side (a whip out left meets a
 * whip in from the right; a zoom through meets a zoom out), and between them it pushes in slowly. Fast moves
 * carry motion blur, so a cut reads as one move, never a strobe.
 */
export function Shot({
  children,
  frames,
  enter = "fade",
  exit = "fade",
  push = 0.035,
  inDur = 12,
  outDur = 10,
  origin = "50% 50%",
}: {
  children: ReactNode;
  frames: number;
  enter?: Move;
  exit?: Move;
  push?: number;
  inDur?: number;
  outDur?: number;
  origin?: string;
}) {
  const f = useCurrentFrame();
  const a = 1 - prog(f, 0, inDur);
  const b = prog(f, frames - outDur, outDur, IN);
  let x = 0;
  let y = 0;
  let s = 1 + push * interpolate(f, [0, frames], [0, 1], { ...CLAMP, easing: GLIDE });
  let o = 1;
  let blur = 0;
  let bx = 0;
  switch (enter) {
    case "whipL":
      x += a * 1100;
      bx += a * 60;
      o *= 1 - a * 0.6;
      break;
    case "whipUp":
      y += a * 700;
      blur += a * 14;
      o *= 1 - a * 0.7;
      break;
    case "zoom":
      s *= mix(1, 0.8, a);
      blur += a * 12;
      o *= 1 - a;
      break;
    case "zoomOut":
      s *= mix(1, 1.35, a);
      blur += a * 14;
      o *= 1 - a * 0.8;
      break;
    case "rise":
      y += a * 90;
      blur += a * 8;
      o *= 1 - a;
      break;
    case "fade":
      o *= 1 - a;
      break;
  }
  switch (exit) {
    case "whipL":
      x -= b * 1100;
      bx += b * 60;
      o *= 1 - b * 0.6;
      break;
    case "whipUp":
      y -= b * 700;
      blur += b * 14;
      o *= 1 - b * 0.7;
      break;
    case "zoom":
      s *= mix(1, 1.4, b);
      blur += b * 14;
      o *= 1 - b * 0.85;
      break;
    case "zoomOut":
      s *= mix(1, 0.8, b);
      blur += b * 12;
      o *= 1 - b;
      break;
    case "rise":
      y -= b * 90;
      blur += b * 8;
      o *= 1 - b;
      break;
    case "fade":
      o *= 1 - b;
      break;
  }
  return (
    <AbsoluteFill style={{ fontFamily: P.font, color: P.ink, opacity: o, transform: `translate3d(${x}px, ${y}px, 0) scale(${s})`, transformOrigin: origin, filter: blur > 0.1 ? `blur(${blur}px)` : undefined }}>
      <BlurX amount={bx} style={{ position: "absolute", inset: 0 }}>
        {children}
      </BlurX>
    </AbsoluteFill>
  );
}

/** Absolute placement in the 1920×1080 frame */
export const at = (left: number, top: number, extra: CSSProperties = {}): CSSProperties => ({ position: "absolute", left, top, ...extra });
