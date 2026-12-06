// Numbers that move: bars growing in on a stagger, and a line drawing itself with its area filling in. Use
// real numbers only; a chart is a claim.
import { useId, type CSSProperties } from "react";
import { useCurrentFrame } from "remotion";
import { evolvePath, getLength, getPointAtLength } from "@remotion/paths";
import { mix, OUT, prog, spr } from "../engine/motion";
import { useLayout } from "../engine/layout";
import { useTheme } from "./theme";

export function Bars({
  values,
  labels,
  at = 0,
  stagger = 3,
  width = 520,
  height = 260,
  color,
  highlight,
  style,
}: {
  values: number[];
  labels?: string[];
  at?: number;
  stagger?: number;
  width?: number;
  height?: number;
  color?: string;
  /** Index of the bar drawn in the accent; the rest are muted */
  highlight?: number;
  style?: CSSProperties;
}) {
  const f = useCurrentFrame();
  const t = useTheme();
  const { u } = useLayout();
  const max = Math.max(...values);
  const gap = 12 * u;
  const bw = (width * u - gap * (values.length - 1)) / values.length;
  return (
    <div style={{ display: "flex", alignItems: "flex-end", gap, width: width * u, height: height * u, fontFamily: t.font, ...style }}>
      {values.map((v, i) => {
        const k = spr(f, at + i * stagger, { damping: 16, stiffness: 140 });
        const lit = highlight === undefined || highlight === i;
        return (
          <div key={i} style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "flex-end", gap: 8 * u, height: "100%" }}>
            <div style={{ width: bw, height: (v / max) * (height - (labels ? 34 : 0)) * u * k, borderRadius: `${8 * u}px ${8 * u}px ${3 * u}px ${3 * u}px`, background: lit ? (color ?? t.accent) : t.card.line }} />
            {labels && <span style={{ fontSize: 15 * u, fontWeight: 700, color: t.card.soft, opacity: Math.min(1, k * 2) }}>{labels[i]}</span>}
          </div>
        );
      })}
    </div>
  );
}

export function LineChart({ points, at = 0, dur = 36, width = 560, height = 240, color, style }: { points: number[]; at?: number; dur?: number; width?: number; height?: number; color?: string; style?: CSSProperties }) {
  const f = useCurrentFrame();
  const t = useTheme();
  const { u } = useLayout();
  const fill = `lc${useId().replace(/:/g, "")}`;
  const w = width * u;
  const h = height * u;
  const max = Math.max(...points);
  const min = Math.min(...points);
  const xy = points.map((p, i) => [(i / (points.length - 1)) * w, h - 8 * u - ((p - min) / (max - min || 1)) * (h - 16 * u)]);
  const d = xy.map(([x, y], i) => `${i ? "L" : "M"}${x.toFixed(1)} ${y.toFixed(1)}`).join(" ");
  const k = prog(f, at, dur, OUT);
  const path = evolvePath(Math.max(0.0001, k), d);
  const c = color ?? t.accent;
  // The pen's tip, riding the end of the drawn line
  const tip = getPointAtLength(d, getLength(d) * k);
  return (
    <svg width={w} height={h} style={{ overflow: "visible", ...style }}>
      <defs>
        <linearGradient id={fill} x1="0" x2="0" y1="0" y2="1">
          <stop offset="0%" stopColor={c} stopOpacity={0.28} />
          <stop offset="100%" stopColor={c} stopOpacity={0} />
        </linearGradient>
      </defs>
      <path d={`${d} L${w} ${h} L0 ${h} Z`} fill={`url(#${fill})`} opacity={prog(f, at + dur * 0.6, 14)} />
      <path d={d} fill="none" stroke={c} strokeWidth={5 * u} strokeLinecap="round" strokeLinejoin="round" strokeDasharray={path.strokeDasharray} strokeDashoffset={path.strokeDashoffset} />
      {k > 0.02 && tip && <circle cx={tip.x} cy={tip.y} r={mix(0, 9 * u, Math.min(1, k * 4))} fill={c} stroke={t.card.bg} strokeWidth={3 * u} />}
    </svg>
  );
}
