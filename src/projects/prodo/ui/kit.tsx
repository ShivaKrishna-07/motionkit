// Prodo's own UI, rebuilt from src/components/kit with the same tokens: cards, badges, buttons, status
// pills, platform tiles, the cursor, an app window and the logo, so every product shot looks like the app.
import type { CSSProperties, ReactNode } from "react";
import { Check, Facebook, Instagram, Linkedin, Loader2, Youtube, type LucideIcon } from "lucide-react";
import { evolvePath, getLength } from "@remotion/paths";
import { FONT, MARK, SHADOW, UI } from "../theme";

export function Card({ children, style, pad = 20 }: { children: ReactNode; style?: CSSProperties; pad?: number }) {
  return (
    <div style={{ background: UI.surface, border: `1px solid ${UI.line}`, borderRadius: 16, boxShadow: SHADOW.card, padding: pad, fontFamily: FONT, color: UI.ink, ...style }}>
      {children}
    </div>
  );
}

const TONES = {
  neutral: { bg: UI.sunken, fg: UI.muted },
  primary: { bg: UI.primarySoft, fg: UI.primary },
  success: { bg: UI.successSoft, fg: UI.success },
  warn: { bg: UI.warnSoft, fg: UI.warn },
  danger: { bg: UI.dangerSoft, fg: UI.danger },
  dark: { bg: "rgba(21,23,28,0.78)", fg: "#fff" },
};

export function Badge({ tone = "neutral", icon: Icon, children, spin, size = 13, style }: { tone?: keyof typeof TONES; icon?: LucideIcon; children: ReactNode; spin?: number; size?: number; style?: CSSProperties }) {
  const t = TONES[tone];
  return (
    <span style={{ display: "inline-flex", alignItems: "center", gap: 6, borderRadius: 999, padding: `${size * 0.36}px ${size * 0.8}px`, fontSize: size, fontWeight: 700, background: t.bg, color: t.fg, whiteSpace: "nowrap", fontFamily: FONT, ...style }}>
      {Icon && <Icon size={size} strokeWidth={2.4} style={spin !== undefined ? { transform: `rotate(${spin}deg)` } : undefined} />}
      {children}
    </span>
  );
}

export function Button({ children, tone = "primary", style, icon: Icon, iconRight: IconRight, spin }: { children: ReactNode; tone?: "primary" | "secondary" | "success"; style?: CSSProperties; icon?: LucideIcon; iconRight?: LucideIcon; spin?: number }) {
  const look =
    tone === "primary"
      ? { background: UI.primary, color: "#fff", border: `1px solid ${UI.primary}` }
      : tone === "success"
        ? { background: UI.success, color: "#fff", border: `1px solid ${UI.success}` }
        : { background: UI.surface, color: UI.ink, border: `1px solid ${UI.lineStrong}` };
  return (
    <span style={{ display: "inline-flex", alignItems: "center", justifyContent: "center", gap: 8, borderRadius: 10, padding: "11px 18px", fontSize: 15, fontWeight: 700, fontFamily: FONT, whiteSpace: "nowrap", ...look, ...style }}>
      {Icon && <Icon size={16} strokeWidth={2.4} style={spin !== undefined ? { transform: `rotate(${spin}deg)` } : undefined} />}
      {children}
      {IconRight && <IconRight size={16} strokeWidth={2.4} />}
    </span>
  );
}

/** The app's icon tile: a soft primary square with the icon */
export function IconTile({ icon: Icon, size = 40, tone = "primary" }: { icon: LucideIcon; size?: number; tone?: keyof typeof TONES }) {
  const t = TONES[tone];
  return (
    <span style={{ display: "grid", placeItems: "center", width: size, height: size, borderRadius: 10, background: t.bg, color: t.fg, flexShrink: 0 }}>
      <Icon size={size * 0.45} strokeWidth={2.2} />
    </span>
  );
}

/** Status pills from the This week board */
export function Status({ state, spin = 0, size = 12 }: { state: "planned" | "producing" | "ready" | "approved" | "scheduled"; spin?: number; size?: number }) {
  if (state === "planned") return <Badge size={size}>Planned</Badge>;
  if (state === "producing") return <Badge tone="primary" icon={Loader2} spin={spin} size={size}>Producing</Badge>;
  if (state === "ready") return <Badge tone="success" icon={Check} size={size}>Ready</Badge>;
  if (state === "approved") return <Badge tone="success" icon={Check} size={size}>Approved</Badge>;
  return <Badge tone="primary" icon={Check} size={size}>Scheduled</Badge>;
}

/** Platform colours from src/config/platforms.ts */
export const PLATFORMS = {
  instagram: { label: "Instagram", color: "#E1306C", icon: Instagram as LucideIcon | null },
  facebook: { label: "Facebook", color: "#1877F2", icon: Facebook as LucideIcon | null },
  tiktok: { label: "TikTok", color: "#000000", icon: null },
  linkedin: { label: "LinkedIn", color: "#0A66C2", icon: Linkedin as LucideIcon | null },
  youtube: { label: "YouTube", color: "#FF0000", icon: Youtube as LucideIcon | null },
};
export type Platform = keyof typeof PLATFORMS;

/** TikTok's note, drawn in its two offset colours */
function TikTokGlyph({ size }: { size: number }) {
  const d = "M14 3v10.2a3.4 3.4 0 1 1-3.4-3.4h.4V6.9a6.3 6.3 0 1 0 5.9 6.3V8.4a7 7 0 0 0 4.1 1.3V6.8A4.1 4.1 0 0 1 17 3z";
  return (
    <svg width={size} height={size} viewBox="0 0 24 24">
      <path d={d} fill="#25F4EE" transform="translate(-0.8 -0.6)" />
      <path d={d} fill="#FE2C55" transform="translate(0.8 0.6)" />
      <path d={d} fill="#fff" />
    </svg>
  );
}

export function PlatformTile({ platform, size = 28, radius }: { platform: Platform; size?: number; radius?: number }) {
  const p = PLATFORMS[platform];
  const bg = platform === "instagram" ? "linear-gradient(45deg,#f9a03f,#e1306c 50%,#833ab4)" : p.color;
  const Icon = p.icon;
  return (
    <span style={{ display: "grid", placeItems: "center", width: size, height: size, borderRadius: radius ?? size * 0.28, background: bg, color: "#fff", flexShrink: 0 }}>
      {Icon ? <Icon size={size * 0.56} strokeWidth={2.2} /> : <TikTokGlyph size={size * 0.62} />}
    </span>
  );
}

/** The pointer: white arrow with a dark edge and a soft shadow; `press` 0→1 squeezes it for a click */
export function Cursor({ x, y, press = 0, opacity = 1, scale = 1 }: { x: number; y: number; press?: number; opacity?: number; scale?: number }) {
  return (
    <div style={{ position: "absolute", left: x, top: y, opacity, transform: `scale(${scale * (1 - 0.16 * press)})`, transformOrigin: "4px 2px", filter: "drop-shadow(0 6px 10px rgba(0,0,0,0.35))", zIndex: 50 }}>
      <svg width={40} height={46} viewBox="0 0 20 23">
        <path d="M2 1.5v17.2l4.6-4.4 3 6.9 3-1.3-3-6.8h6.5z" fill="#fff" stroke="#15171c" strokeWidth={1.3} strokeLinejoin="round" />
      </svg>
    </div>
  );
}

/** A click's ring, spreading from where the cursor pressed */
export function ClickRing({ x, y, t }: { x: number; y: number; t: number }) {
  if (t <= 0 || t >= 1) return null;
  return <div style={{ position: "absolute", left: x - 40, top: y - 40, width: 80, height: 80, borderRadius: 999, border: `3px solid ${UI.primary}`, opacity: 1 - t, transform: `scale(${0.3 + t * 1.4})`, zIndex: 49 }} />;
}

/** An app window: the app's page background, a slim top bar with the mark */
export function AppWindow({ children, width, height, title, style, shadow = SHADOW.float }: { children: ReactNode; width: number; height: number; title?: ReactNode; style?: CSSProperties; shadow?: string }) {
  return (
    <div style={{ width, height, borderRadius: 22, overflow: "hidden", background: UI.bg, boxShadow: shadow, display: "flex", flexDirection: "column", fontFamily: FONT, color: UI.ink, ...style }}>
      <div style={{ height: 52, flexShrink: 0, display: "flex", alignItems: "center", gap: 14, padding: "0 20px", background: UI.surface, borderBottom: `1px solid ${UI.line}` }}>
        <div style={{ display: "flex", gap: 8 }}>
          {["#ff5f57", "#febc2e", "#28c840"].map((c) => (
            <span key={c} style={{ width: 12, height: 12, borderRadius: 99, background: c }} />
          ))}
        </div>
        <Logo size={22} word={17} />
        <div style={{ flex: 1 }} />
        {title}
      </div>
      <div style={{ flex: 1, position: "relative", overflow: "hidden" }}>{children}</div>
    </div>
  );
}

const P_LENGTH = getLength(MARK.p);

/** The mark. `draw` 0→1 draws the P, `dot` 0→1 pops the coral dot, `glow` lights it */
export function LogoMark({ size, draw = 1, dot = 1, glow = 0 }: { size: number; draw?: number; dot?: number; glow?: number }) {
  const path = evolvePath(Math.max(0.0001, draw), MARK.p);
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" style={{ overflow: "visible", flexShrink: 0 }}>
      <defs>
        <radialGradient id="dotglow">
          <stop offset="0%" stopColor={MARK.accent} stopOpacity={0.9} />
          <stop offset="100%" stopColor={MARK.accent} stopOpacity={0} />
        </radialGradient>
      </defs>
      <rect width={32} height={32} rx={8} fill={MARK.tile} stroke="rgba(255,255,255,0.14)" strokeWidth={0.4} />
      <path d={MARK.p} fill="none" stroke={MARK.ink} strokeWidth={MARK.stroke} strokeLinejoin="round" strokeLinecap="butt" strokeDasharray={path.strokeDasharray} strokeDashoffset={path.strokeDashoffset} />
      {glow > 0 && <circle cx={MARK.dot.cx} cy={MARK.dot.cy} r={MARK.dot.r * (2 + glow * 4)} fill="url(#dotglow)" opacity={glow} />}
      <circle cx={MARK.dot.cx} cy={MARK.dot.cy} r={MARK.dot.r * dot} fill={MARK.accent} />
    </svg>
  );
}
export { P_LENGTH };

/** Mark + "Prodo", as in the app */
export function Logo({ size, word, color = UI.ink }: { size: number; word: number; color?: string }) {
  return (
    <span style={{ display: "inline-flex", alignItems: "center", gap: size * 0.36, fontFamily: FONT }}>
      <LogoMark size={size} />
      <span style={{ fontSize: word, fontWeight: 800, letterSpacing: "-0.03em", color, lineHeight: 1 }}>Prodo</span>
    </span>
  );
}

/** A loading placeholder that shimmers */
export function Skeleton({ style, shine = 0 }: { style?: CSSProperties; shine?: number }) {
  return (
    <div
      style={{
        background: `linear-gradient(100deg, ${UI.sunken} 30%, #ffffff ${40 + shine * 0}%, ${UI.sunken} 50%)`,
        backgroundSize: "300% 100%",
        backgroundPosition: `${100 - (shine % 1) * 200}% 0`,
        borderRadius: 10,
        ...style,
      }}
    />
  );
}
