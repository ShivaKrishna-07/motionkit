// Moving type: headlines whose words rise in (on a stagger, or exactly when the voice says them), words that
// slam in on a hit, typing with a caret, a marker sweeping behind a word, and numbers counting up.
import type { CSSProperties, ReactNode } from "react";
import { interpolate, useCurrentFrame } from "remotion";
import { CLAMP, count, mix, OUT, prog, spr, typed } from "../engine/motion";
import { FPS, type Word } from "../engine/timeline.js";
import { useLayout } from "../engine/layout";
import { useTheme } from "./theme";

/**
 * A headline whose words rise in one by one. `words` as a string staggers them from `at`; as voice words
 * (from useScene(id).words()) each enters on the frame it's spoken. `accent` lists word indexes in the accent.
 */
export function Headline({
  words,
  at = 0,
  stagger = 3,
  size = 96,
  accent = [],
  color,
  weight = 800,
  align = "center",
  maxWidth,
  style,
}: {
  words: string | Word[];
  at?: number;
  stagger?: number;
  size?: number;
  accent?: number[];
  color?: string;
  weight?: number;
  align?: "left" | "center" | "right";
  maxWidth?: number;
  style?: CSSProperties;
}) {
  const f = useCurrentFrame();
  const t = useTheme();
  const { u } = useLayout();
  const list = typeof words === "string" ? words.split(/\s+/).filter(Boolean).map((w, i) => ({ word: w, frame: at + i * stagger })) : words.map((w) => ({ word: w.word, frame: Math.round(w.start * FPS) - 1 }));
  return (
    <div
      style={{
        display: "flex",
        flexWrap: "wrap",
        justifyContent: align === "center" ? "center" : align === "right" ? "flex-end" : "flex-start",
        columnGap: "0.25em",
        fontFamily: t.display,
        fontSize: size * u,
        fontWeight: weight,
        letterSpacing: "-0.045em",
        lineHeight: 1.04,
        color: color ?? t.ink,
        maxWidth: maxWidth !== undefined ? maxWidth * u : undefined,
        textWrap: "balance",
        ...style,
      }}
    >
      {list.map((w, i) => {
        const k = prog(f, w.frame, 13, OUT);
        return (
          <span key={i} style={{ display: "inline-block", opacity: Math.min(1, k * 1.7), transform: `translateY(${mix(0.4, 0, k)}em) scale(${mix(0.94, 1, k)})`, filter: k < 0.98 ? `blur(${(1 - k) * 8 * u}px)` : undefined, color: accent.includes(i) ? t.accent : undefined }}>
            {w.word}
          </span>
        );
      })}
    </div>
  );
}

/** Words that slam in on a hit: large to size with a little overshoot, a frame of blur */
export function Slam({ children, at = 0, size = 140, color, style }: { children: ReactNode; at?: number; size?: number; color?: string; style?: CSSProperties }) {
  const f = useCurrentFrame();
  const t = useTheme();
  const { u } = useLayout();
  const k = spr(f, at, { damping: 13, stiffness: 260, mass: 0.7 });
  return (
    <div style={{ fontFamily: t.display, fontSize: size * u, fontWeight: 900, letterSpacing: "-0.055em", lineHeight: 1, color: color ?? t.ink, opacity: Math.min(1, k * 2.5), transform: `scale(${mix(1.6, 1, k)})`, filter: k < 0.6 ? `blur(${(0.6 - k) * 20 * u}px)` : undefined, whiteSpace: "nowrap", ...style }}>
      {children}
    </div>
  );
}

/** Text typing itself from `at`, `perChar` frames a character, with a blinking caret */
export function Typewriter({ text, at = 0, perChar = 2, caret = true, style }: { text: string; at?: number; perChar?: number; caret?: boolean; style?: CSSProperties }) {
  const f = useCurrentFrame();
  const t = useTheme();
  const shown = typed(text, f, at, perChar);
  const done = shown.length === text.length;
  const on = !done || Math.floor((f - at - text.length * perChar) / 15) % 2 === 0;
  return (
    <span style={{ whiteSpace: "pre-wrap", ...style }}>
      {shown}
      {caret && f >= at && <span style={{ display: "inline-block", width: "0.08em", height: "1em", marginLeft: "0.06em", verticalAlign: "-0.12em", background: t.accent, opacity: on ? 1 : 0 }} />}
    </span>
  );
}

/** A marker sweeping in behind inline text from `at` */
export function Highlight({ children, at = 0, dur = 10, color, style }: { children: ReactNode; at?: number; dur?: number; color?: string; style?: CSSProperties }) {
  const f = useCurrentFrame();
  const t = useTheme();
  const k = prog(f, at, dur, OUT);
  return (
    <span style={{ position: "relative", display: "inline-block", ...style }}>
      <span style={{ position: "absolute", left: "-0.08em", right: "-0.08em", top: "0.12em", bottom: "0.04em", background: color ?? t.accent, borderRadius: "0.12em", transform: `scaleX(${k})`, transformOrigin: "0 50%", zIndex: 0 }} />
      <span style={{ position: "relative", zIndex: 1 }}>{children}</span>
    </span>
  );
}

/** A number counting up from `at` over `dur` frames, eased out, with tabular digits */
export function Counter({
  to,
  at = 0,
  dur = 30,
  decimals = 0,
  prefix = "",
  suffix = "",
  style,
}: {
  to: number;
  at?: number;
  dur?: number;
  decimals?: number;
  prefix?: string;
  suffix?: string;
  style?: CSSProperties;
}) {
  const f = useCurrentFrame();
  const n = count(f, at, dur, to);
  // A soft pop when it lands
  const land = interpolate(f, [at + dur - 2, at + dur + 3, at + dur + 10], [1, 1.06, 1], CLAMP);
  return (
    <span style={{ display: "inline-block", fontVariantNumeric: "tabular-nums", transform: `scale(${land})`, ...style }}>
      {prefix}
      {n.toLocaleString("en-US", { minimumFractionDigits: decimals, maximumFractionDigits: decimals })}
      {suffix}
    </span>
  );
}
