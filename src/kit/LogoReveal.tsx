// The brand moment: the mark pops in with a spring and a glow behind it, then the name wipes out from behind
// the mark. Pass the brand's own mark (an <Img> of its logo or an SVG) and its name.
import type { ReactNode } from "react";
import { interpolate, useCurrentFrame } from "remotion";
import { CLAMP, mix, OUT, prog, spr } from "../engine/motion";
import { useLayout } from "../engine/layout";
import { useTheme } from "./theme";

export function LogoReveal({ mark, name, at = 0, size = 180 }: { mark: ReactNode; name: string; at?: number; size?: number }) {
  const f = useCurrentFrame();
  const t = useTheme();
  const { u } = useLayout();
  const s = size * u;
  const pop = spr(f, at, { damping: 12, stiffness: 160, mass: 0.9 });
  const wipe = prog(f, at + 6, 18, OUT);
  const glow = interpolate(f, [at, at + 6, at + 30], [0, 1, 0.35], CLAMP);
  return (
    <div style={{ position: "relative", display: "flex", alignItems: "center", gap: s * 0.3 }}>
      <div style={{ position: "absolute", left: s / 2 - s * 2.5, top: s / 2 - s * 2.5, width: s * 5, height: s * 5, borderRadius: 999, background: `radial-gradient(circle, ${t.accent} 0%, transparent 60%)`, opacity: 0.35 * glow, pointerEvents: "none" }} />
      <div style={{ width: s, height: s, flexShrink: 0, display: "grid", placeItems: "center", transform: `scale(${mix(0.5, 1, pop)})`, opacity: Math.min(1, pop * 2), filter: `drop-shadow(0 ${30 * u}px ${50 * u}px rgba(0,0,0,0.35))` }}>{mark}</div>
      <div style={{ clipPath: `inset(-30% ${100 - wipe * 100}% -30% 0)` }}>
        <span style={{ display: "inline-block", fontFamily: t.display, fontSize: s * 0.82, fontWeight: 800, letterSpacing: "-0.05em", lineHeight: 1, color: t.ink, transform: `translateX(${mix(-s * 0.5, 0, wipe)}px)` }}>{name}</span>
      </div>
    </div>
  );
}
