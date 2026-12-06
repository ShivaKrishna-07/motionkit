// Where a product is shown: a phone, a browser window, and the pointer that uses them (moving along a path of
// waypoints and pressing on clicks), with the ring a click spreads.
import type { CSSProperties, ReactNode } from "react";
import { interpolate } from "remotion";
import { CLAMP, GLIDE, prog } from "../engine/motion";
import { useLayout } from "../engine/layout";
import { Typewriter } from "./text";
import { useTheme } from "./theme";

/** A phone, `width` units wide (9:19.5), its screen holding the children */
export function PhoneFrame({ width = 360, children, style }: { width?: number; children: ReactNode; style?: CSSProperties }) {
  const { u } = useLayout();
  const w = width * u;
  const h = w * (19.5 / 9);
  const pad = w * 0.03;
  return (
    <div style={{ width: w, height: h, borderRadius: w * 0.15, background: "#0b0c10", padding: pad, boxShadow: `0 ${40 * u}px ${90 * u}px rgba(0,0,0,0.35), inset 0 0 0 ${1.5 * u}px rgba(255,255,255,0.12)`, flexShrink: 0, ...style }}>
      <div style={{ position: "relative", width: "100%", height: "100%", borderRadius: w * 0.125, overflow: "hidden", background: "#000" }}>
        {children}
        <div style={{ position: "absolute", top: w * 0.035, left: "50%", width: w * 0.3, height: w * 0.085, marginLeft: -w * 0.15, borderRadius: 999, background: "#000" }} />
      </div>
    </div>
  );
}

/** A browser window: traffic lights, an address bar (typed from `typeAt` when given), the page as children */
export function BrowserWindow({
  width = 1200,
  height = 720,
  url,
  typeAt,
  children,
  style,
}: {
  width?: number;
  height?: number;
  url?: string;
  typeAt?: number;
  children: ReactNode;
  style?: CSSProperties;
}) {
  const t = useTheme();
  const { u } = useLayout();
  const bar = 52 * u;
  return (
    <div style={{ width: width * u, height: height * u, borderRadius: 20 * u, overflow: "hidden", background: t.card.sunken, boxShadow: t.shadow, display: "flex", flexDirection: "column", fontFamily: t.font, color: t.card.ink, flexShrink: 0, ...style }}>
      <div style={{ height: bar, flexShrink: 0, display: "flex", alignItems: "center", gap: 14 * u, padding: `0 ${20 * u}px`, background: t.card.bg, borderBottom: `1px solid ${t.card.line}` }}>
        <div style={{ display: "flex", gap: 8 * u }}>
          {["#ff5f57", "#febc2e", "#28c840"].map((c) => (
            <span key={c} style={{ width: 12 * u, height: 12 * u, borderRadius: 99, background: c }} />
          ))}
        </div>
        {url !== undefined && <Address url={url} typeAt={typeAt} />}
      </div>
      <div style={{ flex: 1, position: "relative", overflow: "hidden" }}>{children}</div>
    </div>
  );
}

function Address({ url, typeAt }: { url: string; typeAt?: number }) {
  const t = useTheme();
  const { u } = useLayout();
  return (
    <div style={{ flex: 1, maxWidth: 560 * u, margin: "0 auto", height: 32 * u, borderRadius: 10 * u, background: t.card.sunken, display: "flex", alignItems: "center", padding: `0 ${14 * u}px`, fontSize: 15 * u, color: t.card.soft, fontWeight: 600 }}>
      {typeAt === undefined ? url : <TypedUrl url={url} at={typeAt} />}
    </div>
  );
}

const TypedUrl = ({ url, at }: { url: string; at: number }) => <Typewriter text={url} at={at} perChar={1.5} />;

/** The pointer: a white arrow with a dark edge; `press` 0→1 squeezes it for a click */
export function Cursor({ x, y, press = 0, opacity = 1 }: { x: number; y: number; press?: number; opacity?: number }) {
  const { u } = useLayout();
  return (
    <div style={{ position: "absolute", left: x, top: y, opacity, transform: `scale(${1 - 0.16 * press})`, transformOrigin: "4px 2px", filter: "drop-shadow(0 6px 10px rgba(0,0,0,0.35))", zIndex: 50 }}>
      <svg width={40 * u} height={46 * u} viewBox="0 0 20 23">
        <path d="M2 1.5v17.2l4.6-4.4 3 6.9 3-1.3-3-6.8h6.5z" fill="#fff" stroke="#15171c" strokeWidth={1.3} strokeLinejoin="round" />
      </svg>
    </div>
  );
}

/** A click's ring spreading from (x, y); `t` 0→1 */
export function ClickRing({ x, y, t: k }: { x: number; y: number; t: number }) {
  const t = useTheme();
  const { u } = useLayout();
  if (k <= 0 || k >= 1) return null;
  const r = 40 * u;
  return <div style={{ position: "absolute", left: x - r, top: y - r, width: 2 * r, height: 2 * r, borderRadius: 999, border: `${3 * u}px solid ${t.accent}`, opacity: 1 - k, transform: `scale(${0.3 + k * 1.4})`, zIndex: 49 }} />;
}

export type Waypoint = { at: number; x: number; y: number; click?: boolean };

/**
 * Where the pointer is at frame f along waypoints: it glides between them (an ease in and out, like a hand),
 * and on a `click` waypoint presses for a few frames. `ring` is that click's ring progress, `clicked` the frame
 * of the last click (or null), for whatever the click sets off.
 */
export function cursorAt(f: number, path: Waypoint[]) {
  let x = path[0].x;
  let y = path[0].y;
  for (let i = 1; i < path.length; i++) {
    const a = path[i - 1];
    const b = path[i];
    if (f >= a.at) {
      const k = interpolate(f, [a.at, b.at - (b.click ? 4 : 0)], [0, 1], { ...CLAMP, easing: GLIDE });
      x = a.x + (b.x - a.x) * k;
      y = a.y + (b.y - a.y) * k;
    }
  }
  const clicks = path.filter((p) => p.click && f >= p.at - 4);
  const last = clicks[clicks.length - 1];
  const press = last ? interpolate(f, [last.at - 4, last.at, last.at + 6], [0, 1, 0], CLAMP) : 0;
  const ring = last ? prog(f, last.at, 18, (t) => t) : 0;
  return { x, y, press, ring, clicked: last ? last.at : null };
}
