// "Rebuild your product's real screens, then bring them to life.": a Studio-like screen built from motionkit's
// own data (its compositions, this film's scene lengths), the pointer pressing Render as the voice says
// "bring", the render filling, and a toast when the file is written
import { useCurrentFrame } from "remotion";
import { Check, Clapperboard, Play } from "lucide-react";
import { useScene, Sfx } from "../../../engine/film";
import { GLIDE, mix, prog, spr } from "../../../engine/motion";
import { useLayout } from "../../../engine/layout";
import { Area, Bars, BrowserWindow, ClickRing, Cursor, cursorAt, Headline, SceneShell, Toast, useTheme } from "../../../kit";
import { FILM } from "../settings.js";
import { SCENES, TOTAL_SECONDS } from "../timeline.js";

const COMPOSITIONS = ["Showcase", "Showcase-Vertical", "Showcase-Square", "Template", "Template-Vertical", "ProdoLaunch", "ProdoLaunchV2", "ProdoDemo"];

export function Product() {
  const f = useCurrentFrame();
  const S = useScene("product");
  const t = useTheme();
  const { u, wide } = useLayout();
  const W = wide ? 1340 : 960;
  const H = wide ? 700 : 800;
  const side = wide ? 290 : 0;
  // The content area, in units (the window's bar is 52)
  const cw = W - side;
  const ch = H - 52;
  const btn = { w: 210, h: 60, right: 36, top: 34 };
  const bx = cw - btn.right - btn.w / 2;
  const by = btn.top + btn.h / 2;
  const click = S.word(6);
  const cur = cursorAt(f, [
    { at: 0, x: cw * 0.42 * u, y: ch * 0.92 * u },
    { at: click - 22, x: cw * 0.6 * u, y: ch * 0.6 * u },
    { at: click, x: (bx - 20) * u, y: (by - 6) * u, click: true },
    { at: click + 40, x: (bx - 60) * u, y: (by + 120) * u },
  ]);
  const p = prog(f, click + 4, 40, GLIDE);
  const done = p >= 1;
  const toast = spr(f, click + 48, { damping: 15, stiffness: 180 });
  const rise = spr(f, 0, { damping: 18, stiffness: 120 });
  const lengths = SCENES.map((s) => +s.length.toFixed(1));

  return (
    <SceneShell enter="whipR" leave="rise">
      <Area gap={44}>
        <Headline words="Your real screens, alive." at={S.word(0)} size={wide ? 76 : 62} accent={[3]} />
        <div style={{ position: "relative", opacity: Math.min(1, rise * 2), transform: `translateY(${mix(120 * u, 0, rise)}px)` }}>
          <BrowserWindow width={W} height={H} url="localhost:3000" typeAt={6}>
            <div style={{ display: "flex", height: "100%", fontFamily: t.font }}>
              {wide && (
                <div style={{ width: side * u, flexShrink: 0, background: t.card.bg, borderRight: `1px solid ${t.card.line}`, padding: `${26 * u}px ${18 * u}px`, display: "flex", flexDirection: "column", gap: 6 * u }}>
                  <span style={{ fontSize: 13 * u, fontWeight: 800, letterSpacing: "0.12em", color: t.card.soft, padding: `0 ${10 * u}px ${10 * u}px` }}>COMPOSITIONS</span>
                  {COMPOSITIONS.map((c, i) => (
                    <span key={c} style={{ display: "flex", alignItems: "center", gap: 10 * u, padding: `${9 * u}px ${10 * u}px`, borderRadius: 9 * u, fontSize: 16 * u, fontWeight: 600, background: i === 0 ? t.accentSoft : "transparent", color: i === 0 ? t.accent : t.card.ink, opacity: prog(f, 8 + i * 2, 10) }}>
                      <Clapperboard size={16 * u} strokeWidth={2.2} />
                      {c}
                    </span>
                  ))}
                </div>
              )}
              <div style={{ position: "relative", flex: 1 }}>
                <div style={{ position: "absolute", left: 36 * u, top: 30 * u, display: "flex", flexDirection: "column", gap: 8 * u }}>
                  <span style={{ fontSize: 34 * u, fontWeight: 800, letterSpacing: "-0.03em", color: t.card.ink }}>Showcase</span>
                  <span style={{ fontSize: 17 * u, fontWeight: 600, color: t.card.soft, fontFamily: t.mono }}>1920×1080 · 30 fps · {TOTAL_SECONDS.toFixed(1)} s</span>
                </div>
                {/* Render: idle, filling, done */}
                <div style={{ position: "absolute", right: btn.right * u, top: btn.top * u, width: btn.w * u, height: btn.h * u, borderRadius: 14 * u, overflow: "hidden", background: done ? "#1f7a4d" : t.accent, color: done ? "#ffffff" : t.onAccent, display: "flex", alignItems: "center", justifyContent: "center", gap: 10 * u, fontSize: 19 * u, fontWeight: 800, transform: `scale(${1 - 0.05 * cur.press})` }}>
                  {p > 0 && !done && <div style={{ position: "absolute", left: 0, top: 0, bottom: 0, width: `${p * 100}%`, background: "rgba(0,0,0,0.18)" }} />}
                  <span style={{ position: "relative", display: "flex", alignItems: "center", gap: 10 * u }}>
                    {done ? <Check size={20 * u} strokeWidth={3} /> : <Play size={18 * u} fill="currentColor" />}
                    {done ? "Rendered" : p > 0 ? `Rendering ${Math.round(p * 100)}%` : "Render"}
                  </span>
                </div>
                <div style={{ position: "absolute", left: 36 * u, right: 36 * u, top: 136 * u, bottom: 36 * u, borderRadius: 16 * u, background: t.card.bg, border: `1px solid ${t.card.line}`, padding: `${24 * u}px ${28 * u}px`, display: "flex", flexDirection: "column", gap: 18 * u }}>
                  <span style={{ fontSize: 15 * u, fontWeight: 800, letterSpacing: "0.1em", color: t.card.soft }}>SCENE LENGTHS (SECONDS)</span>
                  <Bars values={lengths} labels={SCENES.map((s) => s.id)} at={14} stagger={4} width={cw - 72 - 56} height={ch - 136 - 36 - 48 - 60} highlight={SCENES.findIndex((s) => s.id === "product")} />
                </div>
                <Cursor x={cur.x} y={cur.y} press={cur.press} />
                <ClickRing x={(bx - 6) * u} y={by * u} t={cur.ring} />
              </div>
            </div>
          </BrowserWindow>
          <div style={{ position: "absolute", right: -30 * u, top: -34 * u, opacity: Math.min(1, toast * 2), transform: `translateX(${mix(60 * u, 0, toast)}px)` }}>
            <Toast icon={Check} tone="success" title="Rendered" subtitle={`renders/${FILM.output}`} />
          </div>
        </div>
      </Area>
      <Sfx at={6} name="key-2" volume={0.3} />
      <Sfx at={click} name="mouse-click" volume={0.6} />
      <Sfx at={click + 44} name="k-confirmation_002" volume={0.5} />
      <Sfx at={click + 48} name="pop" volume={0.4} />
    </SceneShell>
  );
}
