// Floating UI: a card, a notification toast, and a pill. They take the theme's card colours, so a product's
// own look comes from its theme.
import type { CSSProperties, ReactNode } from "react";
import type { LucideIcon } from "lucide-react";
import { useLayout } from "../engine/layout";
import { useTheme } from "./theme";

export function Card({ children, pad = 24, style }: { children: ReactNode; pad?: number; style?: CSSProperties }) {
  const t = useTheme();
  const { u } = useLayout();
  return <div style={{ background: t.card.bg, color: t.card.ink, border: `1px solid ${t.card.line}`, borderRadius: t.radius * u, boxShadow: t.shadow, padding: pad * u, fontFamily: t.font, ...style }}>{children}</div>;
}

/** A notification: icon tile, title, a line under it */
export function Toast({ icon: Icon, title, subtitle, tone = "accent", style }: { icon: LucideIcon; title: string; subtitle?: string; tone?: "accent" | "success"; style?: CSSProperties }) {
  const t = useTheme();
  const { u } = useLayout();
  const tile = tone === "success" ? { bg: "#e7f4ec", fg: "#1b6e45" } : { bg: t.accentSoft, fg: t.accent };
  return (
    <div style={{ display: "inline-flex", alignItems: "center", gap: 14 * u, padding: `${14 * u}px ${22 * u}px ${14 * u}px ${14 * u}px`, borderRadius: 18 * u, background: t.card.bg, color: t.card.ink, boxShadow: t.shadow, fontFamily: t.font, ...style }}>
      <span style={{ display: "grid", placeItems: "center", width: 48 * u, height: 48 * u, borderRadius: 13 * u, background: tile.bg, color: tile.fg }}>
        <Icon size={24 * u} strokeWidth={2.4} />
      </span>
      <span style={{ display: "flex", flexDirection: "column", gap: 3 * u }}>
        <span style={{ fontSize: 19 * u, fontWeight: 800 }}>{title}</span>
        {subtitle && <span style={{ fontSize: 15 * u, color: t.card.soft }}>{subtitle}</span>}
      </span>
    </div>
  );
}

/** A rounded label; `tone` accent (filled), soft (tinted) or line (outlined, on the canvas) */
export function Pill({ children, icon: Icon, tone = "soft", size = 18, style }: { children: ReactNode; icon?: LucideIcon; tone?: "accent" | "soft" | "line"; size?: number; style?: CSSProperties }) {
  const t = useTheme();
  const { u } = useLayout();
  const look =
    tone === "accent"
      ? { background: t.accent, color: t.onAccent }
      : tone === "soft"
        ? { background: t.accentSoft, color: t.accent }
        : { background: "transparent", color: t.ink, boxShadow: `inset 0 0 0 ${1.5 * u}px ${t.line}` };
  return (
    <span style={{ display: "inline-flex", alignItems: "center", gap: 0.45 * size * u, padding: `${0.5 * size * u}px ${0.95 * size * u}px`, borderRadius: 999, fontFamily: t.font, fontSize: size * u, fontWeight: 700, whiteSpace: "nowrap", ...look, ...style }}>
      {Icon && <Icon size={size * 1.05 * u} strokeWidth={2.4} />}
      {children}
    </span>
  );
}
