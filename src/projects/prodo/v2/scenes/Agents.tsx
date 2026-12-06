// Version 2 (light). 28.9–32.7 s. "Then, every week, ten AI agents get to work." Prodo's ten agents (docs/technical.md → Agents)
// orbit on a ring; "10" counts up on "ten", and on "get to work" they light up one after another.
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { BookOpen, CalendarDays, Clapperboard, Globe, Lightbulb, LineChart, Palette, Send, ShieldCheck, TrendingUp, type LucideIcon } from "lucide-react";
import { LIGHT, FONT, IN } from "../../theme";
import { count, mix, prog, spr } from "../../../../engine/motion";
import { Sfx, useScene } from "../../../../engine/film";

const AGENTS: { name: string; icon: LucideIcon }[] = [
  { name: "Planner", icon: CalendarDays },
  { name: "Creative Director", icon: Lightbulb },
  { name: "QA Critic", icon: ShieldCheck },
  { name: "Producer", icon: Clapperboard },
  { name: "Publisher", icon: Send },
  { name: "Performance Analyst", icon: LineChart },
  { name: "Website Analyst", icon: Globe },
  { name: "Visual Identity", icon: Palette },
  { name: "Social & Market", icon: TrendingUp },
  { name: "Brand Strategist", icon: BookOpen },
];
const DAYS = ["M", "T", "W", "T", "F", "S", "S"];
const C = { x: 960, y: 560 };
const R = { x: 790, y: 255 };

export function Agents() {
  const f = useCurrentFrame();
  const S = useScene("agents");
  const everyAt = 6;
  const tenAt = S.word(1);
  const aiAt = S.word(2);
  const workAt = S.word(4);

  const ring = prog(f, 4, 26);
  const leave = prog(f, S.frames - 10, 10, IN);
  const n = Math.round(count(f, tenAt, 14, 10));
  const tenLand = spr(f, tenAt, { damping: 13, stiffness: 220 });
  const spin = -90 + f * 0.55;
  // The ring's length, for drawing it on
  const ringLen = Math.PI * (3 * (R.x + R.y) - Math.sqrt((3 * R.x + R.y) * (R.x + 3 * R.y)));

  const nodes = AGENTS.map((a, i) => {
    const angle = ((spin + i * 36) * Math.PI) / 180;
    const depth = (Math.sin(angle) + 1) / 2;
    return { ...a, i, x: C.x + R.x * Math.cos(angle), y: C.y + R.y * Math.sin(angle), depth };
  });

  const Node = ({ node }: { node: (typeof nodes)[number] }) => {
    const t = spr(f, 6 + node.i * 2, { damping: 16, stiffness: 160 });
    const lit = prog(f, workAt + node.i * 2.4, 6);
    const scale = (0.66 + 0.42 * node.depth) * mix(0.5, 1, t);
    const Icon = node.icon;
    return (
      <div
        style={{
          position: "absolute",
          left: node.x,
          top: node.y,
          transform: `translate(-50%, -50%) scale(${scale})`,
          opacity: Math.min(1, t * 2) * (0.38 + 0.62 * node.depth),
          display: "flex",
          alignItems: "center",
          gap: 12,
          padding: "12px 20px 12px 12px",
          borderRadius: 999,
          background: "#ffffff",
          border: `1.5px solid rgba(47,69,197,${0.08 + 0.55 * lit})`,
          boxShadow: `0 0 ${30 * lit}px rgba(47,69,197,${0.35 * lit}), 0 16px 34px rgba(21,23,28,0.10), 0 2px 6px rgba(21,23,28,0.06)`,
          whiteSpace: "nowrap",
          zIndex: Math.round(node.depth * 100),
        }}
      >
        <span style={{ width: 44, height: 44, borderRadius: 999, display: "grid", placeItems: "center", background: lit > 0.5 ? LIGHT.accent : LIGHT.accentSoft, color: lit > 0.5 ? "#ffffff" : LIGHT.accent }}>
          <Icon size={22} strokeWidth={2.3} />
        </span>
        <span style={{ fontSize: 23, fontWeight: 700, color: LIGHT.ink, letterSpacing: "-0.01em" }}>{node.name}</span>
      </div>
    );
  };

  return (
    <AbsoluteFill style={{ fontFamily: FONT, opacity: 1 - leave, transform: `scale(${1 + leave * 1.3})`, filter: leave > 0.02 ? `blur(${leave * 14}px)` : undefined }}>
      {/* The ring, drawn on, with a light running round it */}
      <svg width={1920} height={1080} style={{ position: "absolute", inset: 0 }}>
        <ellipse cx={C.x} cy={C.y} rx={R.x} ry={R.y} fill="none" stroke="rgba(47,69,197,0.28)" strokeWidth={2} strokeDasharray={ringLen} strokeDashoffset={ringLen * (1 - ring)} />
        {ring >= 1 &&
          [0, 0.5].map((o) => {
            const a = ((f * 3.2 + o * 360) * Math.PI) / 180;
            return <circle key={o} cx={C.x + R.x * Math.cos(a)} cy={C.y + R.y * Math.sin(a)} r={6} fill={LIGHT.accent} style={{ filter: "drop-shadow(0 0 8px rgba(47,69,197,0.6))" }} />;
          })}
      </svg>

      {nodes.filter((n) => n.depth < 0.5).map((node) => <Node key={node.name} node={node} />)}

      {/* Every week · 10 · AI agents */}
      <div style={{ position: "absolute", left: 0, right: 0, top: 250, display: "flex", flexDirection: "column", alignItems: "center", zIndex: 50 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 14, padding: "10px 18px", borderRadius: 999, background: "#ffffff", border: "1px solid rgba(21,23,28,0.08)", boxShadow: LIGHT.liftSoft, opacity: prog(f, everyAt - 2, 8) }}>
          <span style={{ fontSize: 20, fontWeight: 700, color: LIGHT.soft }}>Every week</span>
          <div style={{ display: "flex", gap: 6 }}>
            {DAYS.map((d, i) => {
              const on = prog(f, everyAt + 2 + i * 1.6, 4);
              return (
                <span key={i} style={{ width: 28, height: 28, borderRadius: 99, display: "grid", placeItems: "center", fontSize: 13, fontWeight: 800, background: on > 0.5 ? LIGHT.accent : "rgba(21,23,28,0.06)", color: on > 0.5 ? "#ffffff" : LIGHT.soft }}>
                  {d}
                </span>
              );
            })}
          </div>
        </div>
        <span style={{ fontSize: 300, fontWeight: 800, letterSpacing: "-0.06em", lineHeight: 1, color: LIGHT.ink, fontVariantNumeric: "tabular-nums", marginTop: 6, opacity: Math.min(1, tenLand * 2), transform: `scale(${mix(0.7, 1, tenLand)})`, textShadow: "0 20px 60px rgba(47,69,197,0.18)" }}>
          {f >= tenAt ? n : 0}
        </span>
        <span style={{ fontSize: 58, fontWeight: 800, letterSpacing: "-0.035em", color: LIGHT.accent, marginTop: -10, opacity: prog(f, aiAt, 10), transform: `translateY(${mix(20, 0, prog(f, aiAt, 10))}px)` }}>AI agents</span>
      </div>

      {nodes.filter((n) => n.depth >= 0.5).map((node) => <Node key={node.name} node={node} />)}

      <Sfx at={4} name="shimmer" volume={0.3} />
      {Array.from({ length: 10 }, (_, i) => (
        <Sfx key={i} at={tenAt + Math.round(i * 1.4)} name="tick" volume={0.2} />
      ))}
      <Sfx at={tenAt + 14} name="k-drop_002" volume={0.4} />
      <Sfx at={workAt} name="k-maximize_008" volume={0.4} />
      <Sfx at={S.frames - 9} name="whoosh" volume={0.5} />
    </AbsoluteFill>
  );
}
