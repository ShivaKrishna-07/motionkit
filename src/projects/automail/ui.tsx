// Auto Mail's own UI, rebuilt from the app (frontend/src/components, features/*) in its light theme: the logo tile,
// the sidebar (Inbox Sync, Workspace, Mail Categories), badges, inverted buttons, category chips, the window, a
// phone, an audio waveform, and the film's light canvas.
import type { CSSProperties, ReactNode } from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { noise2D } from "@remotion/noise";
import { ChevronDown, Folder, Inbox, MessageSquare, PenTool, PlayCircle, RefreshCw, Tag, type LucideIcon } from "lucide-react";
import { CAT, FONT, SHADOW, UI, type Cat } from "./theme";
import { IN, mix, prog } from "../../engine/motion";

/**
 * A scene's frame: a slow push-in while it plays (so no shot ever sits still), and the house exit over its last
 * `out` frames (scale down, blur, fade into the canvas the next scene rises from). `out = 0` keeps it to the end.
 */
export function Shot({ frames, children, push = 0.03, out = 9 }: { frames: number; children: ReactNode; push?: number; out?: number }) {
  const f = useCurrentFrame();
  const t = out ? prog(f, frames - out, out, IN) : 0;
  const s = (1 + push * (f / frames)) * mix(1, 0.96, t);
  return <AbsoluteFill style={{ fontFamily: FONT, color: UI.ink, opacity: 1 - t, transform: `scale(${s})`, filter: t > 0.02 ? `blur(${t * 8}px)` : undefined }}>{children}</AbsoluteFill>;
}

/** A point along a curved flight from a to b, bending `lift` px up at the middle */
export function arc(a: { x: number; y: number }, b: { x: number; y: number }, t: number, lift = 160) {
  const cx = (a.x + b.x) / 2;
  const cy = Math.min(a.y, b.y) - lift;
  const u = 1 - t;
  return { x: u * u * a.x + 2 * u * t * cx + t * t * b.x, y: u * u * a.y + 2 * u * t * cy + t * t * b.y };
}

/** A big headline's word that rises in when it is spoken */
export function Word({ f, at, children, color, style }: { f: number; at: number; children: ReactNode; color?: string; style?: CSSProperties }) {
  const t = prog(f, at, 13);
  return <span style={{ display: "inline-block", opacity: Math.min(1, t * 1.8), transform: `translateY(${mix(0.42, 0, t)}em)`, filter: t < 0.98 ? `blur(${mix(8, 0, t)}px)` : undefined, color, ...style }}>{children}</span>;
}

/** The logo: a rounded tile in the ink colour with a bold "A" (frontend/src/components/Logo.tsx) */
export function LogoMark({ size = 48, style }: { size?: number; style?: CSSProperties }) {
  return (
    <div style={{ width: size, height: size, borderRadius: size * 0.27, background: UI.ink, display: "grid", placeItems: "center", flexShrink: 0, ...style }}>
      <span style={{ fontFamily: FONT, fontWeight: 900, fontSize: size * 0.56, color: "#fff", lineHeight: 1, transform: `translateY(${size * 0.02}px)`, letterSpacing: "-0.02em" }}>A</span>
    </div>
  );
}

export function Logo({ size = 32, style }: { size?: number; style?: CSSProperties }) {
  return (
    <div style={{ display: "flex", alignItems: "center", gap: size * 0.38, fontFamily: FONT, ...style }}>
      <LogoMark size={size} />
      <span style={{ fontSize: size * 0.62, fontWeight: 800, letterSpacing: "-0.03em", color: UI.ink, whiteSpace: "nowrap" }}>Auto Mail</span>
    </div>
  );
}

/** The app's small uppercase labels ("EXECUTIVE SUMMARY", "SOURCES CITED") */
export function MicroLabel({ children, color = UI.muted, size = 14, style }: { children: ReactNode; color?: string; size?: number; style?: CSSProperties }) {
  return <span style={{ fontFamily: FONT, fontSize: size, fontWeight: 700, letterSpacing: "0.12em", textTransform: "uppercase", color, whiteSpace: "nowrap", ...style }}>{children}</span>;
}

const TONES = {
  neutral: { bg: UI.sunken, fg: UI.muted },
  primary: { bg: UI.primarySoft, fg: UI.primaryInk },
  success: { bg: UI.successSoft, fg: UI.success },
  danger: { bg: UI.dangerSoft, fg: UI.danger },
  warn: { bg: UI.warnSoft, fg: UI.warn },
  ink: { bg: UI.ink, fg: "#ffffff" },
};
export type Tone = keyof typeof TONES;

export function Badge({ tone = "neutral", icon: Icon, children, size = 16, style }: { tone?: Tone; icon?: LucideIcon; children: ReactNode; size?: number; style?: CSSProperties }) {
  const t = TONES[tone];
  return (
    <span style={{ display: "inline-flex", alignItems: "center", gap: size * 0.4, borderRadius: 999, padding: `${size * 0.34}px ${size * 0.72}px`, fontFamily: FONT, fontSize: size, fontWeight: 700, background: t.bg, color: t.fg, whiteSpace: "nowrap", ...style }}>
      {Icon && <Icon size={size * 1.05} strokeWidth={2.4} />}
      {children}
    </span>
  );
}

/** A category chip in its colour */
export function CatChip({ cat, size = 15, style }: { cat: Cat; size?: number; style?: CSSProperties }) {
  const c = CAT[cat];
  return (
    <span style={{ display: "inline-flex", alignItems: "center", gap: size * 0.45, borderRadius: 999, padding: `${size * 0.3}px ${size * 0.7}px`, fontFamily: FONT, fontSize: size, fontWeight: 700, background: c.bg, color: c.fg, whiteSpace: "nowrap", ...style }}>
      <span style={{ width: size * 0.5, height: size * 0.5, borderRadius: 99, background: c.solid }} />
      {cat}
    </span>
  );
}

export function Button({ tone = "ink", icon: Icon, iconRight: IconRight, children, size = 17, style }: { tone?: "ink" | "primary" | "outline" | "soft"; icon?: LucideIcon; iconRight?: LucideIcon; children: ReactNode; size?: number; style?: CSSProperties }) {
  const look =
    tone === "ink"
      ? { background: UI.ink, color: "#fff", border: `1px solid ${UI.ink}` }
      : tone === "primary"
        ? { background: UI.primary, color: "#fff", border: `1px solid ${UI.primary}` }
        : tone === "soft"
          ? { background: UI.sunken, color: UI.ink, border: `1px solid ${UI.line}` }
          : { background: UI.surface, color: UI.ink, border: `1px solid ${UI.line}` };
  return (
    <span style={{ display: "inline-flex", alignItems: "center", justifyContent: "center", gap: size * 0.5, borderRadius: size * 0.7, padding: `${size * 0.62}px ${size * 1.1}px`, fontFamily: FONT, fontSize: size, fontWeight: 700, whiteSpace: "nowrap", ...look, ...style }}>
      {Icon && <Icon size={size * 1.05} strokeWidth={2.4} />}
      {children}
      {IconRight && <IconRight size={size * 1.05} strokeWidth={2.4} />}
    </span>
  );
}

export function IconTile({ icon: Icon, size = 44, fg = UI.primaryInk, bg = UI.primarySoft, radius }: { icon: LucideIcon; size?: number; fg?: string; bg?: string; radius?: number }) {
  return (
    <span style={{ display: "grid", placeItems: "center", width: size, height: size, borderRadius: radius ?? size * 0.3, background: bg, color: fg, flexShrink: 0 }}>
      <Icon size={size * 0.5} strokeWidth={2.2} />
    </span>
  );
}

const AVATAR = ["#1a73e8", "#e8710a", "#188038", "#a142f4", "#d93025", "#12b5cb", "#c26401"];
/** A sender's initial in a circle (the thread timeline's avatars) */
export function Avatar({ name, size = 40, color }: { name: string; size?: number; color?: string }) {
  const c = color ?? AVATAR[name.charCodeAt(0) % AVATAR.length];
  return (
    <span style={{ width: size, height: size, borderRadius: 999, background: c, color: "#fff", display: "grid", placeItems: "center", fontFamily: FONT, fontWeight: 800, fontSize: size * 0.42, flexShrink: 0 }}>
      {name[0]}
    </span>
  );
}

/** The app in a window: a light title bar with the traffic lights, the page below */
export function Window({ w, h, title = "Auto Mail", children, style }: { w: number; h: number; title?: string; children: ReactNode; style?: CSSProperties }) {
  return (
    <div style={{ width: w, height: h, borderRadius: 18, overflow: "hidden", background: UI.surface, boxShadow: SHADOW.lift, display: "flex", flexDirection: "column", fontFamily: FONT, color: UI.ink, ...style }}>
      <div style={{ height: 44, flexShrink: 0, display: "flex", alignItems: "center", padding: "0 18px", borderBottom: `1px solid ${UI.line}`, background: UI.surface, position: "relative" }}>
        <div style={{ display: "flex", gap: 8 }}>
          {["#ff5f57", "#febc2e", "#28c840"].map((c) => (
            <span key={c} style={{ width: 12, height: 12, borderRadius: 99, background: c }} />
          ))}
        </div>
        <span style={{ position: "absolute", left: 0, right: 0, textAlign: "center", fontSize: 15, fontWeight: 600, color: UI.muted }}>{title}</span>
      </div>
      <div style={{ flex: 1, position: "relative", overflow: "hidden", display: "flex" }}>{children}</div>
    </div>
  );
}

export const CATS: Cat[] = ["Professional", "Personal", "Notification", "Finance", "Newsletter", "Job"];

/** The dashboard's sidebar: brand, Inbox Sync, Workspace and the Mail Categories (Sidebar.tsx) */
export function Sidebar({
  active = "inbox",
  open = 1,
  sync = null,
  lit,
  counts,
  w = 270,
}: {
  active?: "inbox" | "search" | "compose" | null;
  /** How far the categories are unfolded, 0 to 1 */
  open?: number;
  /** Sync progress 0–1 while syncing, or null for "Up to date" */
  sync?: number | null;
  /** A category to light up */
  lit?: Cat | null;
  counts?: Partial<Record<Cat, number>>;
  w?: number;
}) {
  const items: { id: "inbox" | "search" | "compose"; icon: LucideIcon; label: string }[] = [
    { id: "inbox", icon: Inbox, label: "Inbox" },
    { id: "search", icon: MessageSquare, label: "AI Search" },
    { id: "compose", icon: PenTool, label: "Compose" },
  ];
  return (
    <div style={{ width: w, flexShrink: 0, height: "100%", background: UI.sidebar, borderRight: `1px solid ${UI.line}`, padding: "16px 14px", display: "flex", flexDirection: "column", gap: 14, fontFamily: FONT }}>
      <Logo size={30} style={{ padding: "4px 6px" }} />
      <div style={{ borderRadius: 12, border: `1px solid ${UI.line}`, background: UI.surface, padding: 12, display: "flex", flexDirection: "column", gap: 10 }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <MicroLabel size={11}>Inbox Sync</MicroLabel>
          <span style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 13, fontWeight: 600, color: sync === null ? UI.success : UI.muted }}>
            <span style={{ width: 8, height: 8, borderRadius: 99, background: sync === null ? "#22c55e" : "#eab308" }} />
            {sync === null ? "Up to date" : `${Math.round(sync * 100)}%`}
          </span>
        </div>
        {sync === null ? (
          <span style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 8, borderRadius: 9, border: `1px solid ${UI.line}`, padding: "8px 0", fontSize: 14, fontWeight: 700 }}>
            <RefreshCw size={14} strokeWidth={2.4} /> Refresh Emails
          </span>
        ) : (
          <div style={{ display: "flex", flexDirection: "column", gap: 7 }}>
            <span style={{ fontSize: 13, color: UI.muted, fontWeight: 600 }}>Fetching and analyzing emails…</span>
            <div style={{ height: 6, borderRadius: 99, background: UI.sunken, overflow: "hidden" }}>
              <div style={{ width: `${sync * 100}%`, height: "100%", background: UI.ink, borderRadius: 99 }} />
            </div>
          </div>
        )}
      </div>
      <MicroLabel size={11} style={{ padding: "4px 8px 0" }}>Workspace</MicroLabel>
      <div style={{ display: "flex", flexDirection: "column", gap: 2 }}>
        {items.map((it) => {
          const on = it.id === active;
          return (
            <span key={it.id} style={{ position: "relative", display: "flex", alignItems: "center", gap: 12, padding: "9px 12px", borderRadius: 9, background: on ? UI.sunken : "transparent", fontSize: 16, fontWeight: on ? 700 : 500, color: on ? UI.ink : UI.muted }}>
              {on && <span style={{ position: "absolute", left: -14, top: 8, width: 4, height: 22, borderRadius: 4, background: UI.ink }} />}
              <it.icon size={18} strokeWidth={on ? 2.6 : 2} /> {it.label}
            </span>
          );
        })}
        <span style={{ display: "flex", alignItems: "center", gap: 12, padding: "9px 12px", fontSize: 16, fontWeight: 500, color: UI.muted }}>
          <PlayCircle size={18} strokeWidth={2} /> Watch Demo
        </span>
      </div>
      <span style={{ display: "flex", alignItems: "center", gap: 10, padding: "6px 12px", fontSize: 15, fontWeight: 700, color: UI.ink2 }}>
        <Folder size={17} strokeWidth={2.2} /> Mail Categories
        <span style={{ flex: 1 }} />
        <ChevronDown size={16} style={{ transform: `rotate(${mix(-90, 0, open)}deg)` }} />
      </span>
      <div style={{ display: "flex", flexDirection: "column", gap: 2, height: open * 6 * 38, overflow: "hidden", opacity: open }}>
        {CATS.map((c) => {
          const on = lit === c;
          return (
            <span key={c} style={{ display: "flex", alignItems: "center", gap: 10, height: 36, padding: "0 12px 0 22px", borderRadius: 9, background: on ? CAT[c].bg : "transparent", fontSize: 15, fontWeight: on ? 700 : 500, color: on ? CAT[c].fg : UI.muted }}>
              <Tag size={15} strokeWidth={2.2} color={CAT[c].solid} /> {c}
              <span style={{ flex: 1 }} />
              {counts?.[c] !== undefined && <span style={{ fontSize: 13, fontWeight: 700, color: on ? CAT[c].fg : UI.faint, fontVariantNumeric: "tabular-nums" }}>{counts[c]}</span>}
            </span>
          );
        })}
      </div>
    </div>
  );
}

/** A phone (dark bezel, light screen) */
export function Phone({ w = 380, children, style }: { w?: number; children: ReactNode; style?: CSSProperties }) {
  const h = w * (19.5 / 9);
  return (
    <div style={{ width: w, height: h, borderRadius: w * 0.14, background: "#0d0f14", padding: w * 0.028, boxShadow: "0 50px 100px rgba(15,23,42,0.25), 0 16px 32px rgba(15,23,42,0.12)", flexShrink: 0, ...style }}>
      <div style={{ position: "relative", width: "100%", height: "100%", borderRadius: w * 0.115, overflow: "hidden", background: UI.canvas, fontFamily: FONT, color: UI.ink }}>
        {children}
        <div style={{ position: "absolute", top: w * 0.03, left: "50%", width: w * 0.28, height: w * 0.075, marginLeft: -w * 0.14, borderRadius: 999, background: "#0d0f14" }} />
      </div>
    </div>
  );
}

/** An audio waveform: bars that move with the voice while it plays, coloured up to `progress` */
export function Waveform({ n = 48, w = 600, h = 80, playing = 1, progress = 0, color = UI.primary, rest = "#cfd8e6", seed = "w" }: { n?: number; w?: number; h?: number; playing?: number; progress?: number; color?: string; rest?: string; seed?: string }) {
  const f = useCurrentFrame();
  const gap = 4;
  const bw = (w - gap * (n - 1)) / n;
  return (
    <div style={{ width: w, height: h, display: "flex", alignItems: "center", gap }}>
      {Array.from({ length: n }, (_, i) => {
        const shape = 0.35 + 0.65 * Math.abs(Math.sin(i * 0.55) * Math.cos(i * 0.21));
        const live = 0.5 + 0.5 * noise2D(seed, i * 0.3, f / 6);
        const k = mix(shape * 0.5, shape * mix(0.4, 1, live), playing);
        return <span key={i} style={{ width: bw, height: Math.max(4, k * h), borderRadius: 99, background: i / n < progress ? color : rest }} />;
      })}
    </div>
  );
}

/** The film's canvas: Auto Mail's cool off-white, soft Google-blue light drifting, a faint dot grid and grain */
export function Backdrop({ glow = 1 }: { glow?: number }) {
  const f = useCurrentFrame();
  const ax = noise2D("aax", f / 260, 0) * 240;
  const ay = noise2D("aay", f / 300, 0) * 150;
  const bx = noise2D("abx", f / 280, 1) * 260;
  const by = noise2D("aby", f / 320, 1) * 160;
  return (
    <AbsoluteFill style={{ background: "radial-gradient(120% 95% at 50% 40%, #ffffff 0%, #f6f8fb 55%, #e9eef5 100%)", overflow: "hidden" }}>
      <div style={{ position: "absolute", left: 160 + ax, top: -160 + ay, width: 1000, height: 1000, borderRadius: 999, background: "#a8c7fa", opacity: 0.26 * glow, filter: "blur(190px)" }} />
      <div style={{ position: "absolute", right: 40 + bx, bottom: -340 + by, width: 900, height: 900, borderRadius: 999, background: "#cde6d6", opacity: 0.22 * glow, filter: "blur(200px)" }} />
      <div
        style={{
          position: "absolute",
          inset: -40,
          opacity: 0.75,
          backgroundImage: "radial-gradient(rgba(15,23,42,0.09) 1.2px, transparent 1.6px)",
          backgroundSize: "38px 38px",
          backgroundPosition: `${(f * 0.25) % 38}px ${(f * 0.12) % 38}px`,
          maskImage: "radial-gradient(70% 70% at 50% 50%, black 15%, transparent 85%)",
          WebkitMaskImage: "radial-gradient(70% 70% at 50% 50%, black 15%, transparent 85%)",
        }}
      />
      <AbsoluteFill style={{ opacity: 0.03, mixBlendMode: "multiply" }}>
        <svg width="100%" height="100%">
          <filter id={`amgrain${f % 8}`}>
            <feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves={2} seed={f % 8} stitchTiles="stitch" />
            <feColorMatrix type="saturate" values="0" />
          </filter>
          <rect width="100%" height="100%" filter={`url(#amgrain${f % 8})`} />
        </svg>
      </AbsoluteFill>
      <AbsoluteFill style={{ background: "radial-gradient(110% 85% at 50% 50%, transparent 60%, rgba(15,23,42,0.06) 100%)" }} />
    </AbsoluteFill>
  );
}

/** A soft bloom of light over a cut */
export function Bloom({ at, dur = 14, color = "#d2e3fc", strength = 0.8 }: { at: number; dur?: number; color?: string; strength?: number }) {
  const f = useCurrentFrame();
  const t = f - at;
  if (t < 0 || t > dur) return null;
  const o = strength * (t < 2 ? t / 2 : 1 - (t - 2) / (dur - 2));
  return <AbsoluteFill style={{ background: `radial-gradient(55% 55% at 50% 50%, ${color} 0%, ${color}00 70%)`, opacity: o, pointerEvents: "none" }} />;
}

/** A one-line email as a small card: avatar, sender, subject, an optional category chip */
export function MailChip({ from, subject, cat, w = 420, style }: { from: string; subject: string; cat?: Cat; w?: number; style?: CSSProperties }) {
  return (
    <div style={{ width: w, display: "flex", alignItems: "center", gap: 12, padding: "12px 14px", borderRadius: 14, background: UI.surface, boxShadow: SHADOW.card, fontFamily: FONT, ...style }}>
      <Avatar name={from} size={36} />
      <div style={{ display: "flex", flexDirection: "column", gap: 2, minWidth: 0, flex: 1 }}>
        <span style={{ fontSize: 15, fontWeight: 700, color: UI.ink, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{from}</span>
        <span style={{ fontSize: 14, color: UI.muted, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{subject}</span>
      </div>
      {cat && <CatChip cat={cat} size={13} />}
    </div>
  );
}
