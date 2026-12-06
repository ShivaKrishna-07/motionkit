// Version 2 (light). 57.3–61.6 s. "Then it studies what worked, and gets smarter every week." The Performance screen: results count
// up, the reach line draws, "What's working" fills in, and the learnings loop back into next week's plan.
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { evolvePath } from "@remotion/paths";
import { ArrowUpRight, RefreshCw, Sparkles, TrendingUp } from "lucide-react";
import { FONT, IN, LIGHT, OUT, SHADOW, UI } from "../../theme";
import { CLAMP, count, css, enter, mix, prog, Stage } from "../../../../engine/motion";
import { Sfx, useScene } from "../../../../engine/film";
import { AppWindow, Badge, IconTile } from "../../ui/kit";

const W = 1560;
const H = 840;
const KPIS = [
  { label: "Reach", to: 48.2, fmt: (v: number) => `${v.toFixed(1)}K`, delta: "32%" },
  { label: "Engagement rate", to: 6.4, fmt: (v: number) => `${v.toFixed(1)}%`, delta: "1.8 pts" },
  { label: "Saves", to: 1284, fmt: (v: number) => Math.round(v).toLocaleString("en-US"), delta: "41%" },
  { label: "New followers", to: 1240, fmt: (v: number) => `+${Math.round(v).toLocaleString("en-US")}`, delta: "18%" },
];
const LEARNINGS = [
  { text: "Question hooks get more saves than statements", sign: "Strong sign" },
  { text: "Videos with the real product reach the most people", sign: "Strong sign" },
  { text: "Evenings, 6 to 8 PM, work best for you", sign: "Early sign" },
];
// Reach over four weeks, rising with the learnings
const CHART = { w: 880, h: 300 };
const POINTS = [0.12, 0.2, 0.17, 0.3, 0.34, 0.31, 0.45, 0.52, 0.49, 0.62, 0.7, 0.68, 0.82, 0.9];
const LINE = POINTS.map((v, i) => {
  const x = (i / (POINTS.length - 1)) * CHART.w;
  const y = CHART.h - v * CHART.h;
  if (i === 0) return `M ${x} ${y}`;
  const px = ((i - 1) / (POINTS.length - 1)) * CHART.w;
  const py = CHART.h - POINTS[i - 1] * CHART.h;
  const mx = (px + x) / 2;
  return `C ${mx} ${py}, ${mx} ${y}, ${x} ${y}`;
}).join(" ");

export function Learn() {
  const f = useCurrentFrame();
  const S = useScene("learn");
  const studiesAt = S.word(2);
  const whatAt = S.word(3);
  const smarterAt = S.word(7);

  const rise = prog(f, 0, 24, OUT);
  const draw = prog(f, studiesAt, 34, (t) => 1 - Math.pow(1 - t, 2));
  const path = evolvePath(Math.max(0.0001, draw), LINE);
  const leave = prog(f, S.frames - 8, 8, IN);

  return (
    <AbsoluteFill style={{ fontFamily: FONT, opacity: 1 - leave, transform: `scale(${1 - leave * 0.1})` }}>
      <Stage rx={mix(24, 5, rise)} ry={interpolate(f, [0, S.frames], [-4, 3])} y={mix(260, 0, rise)} scale={mix(0.86, 1, rise) * interpolate(f, [0, S.frames], [1, 1.04])}>
        <div style={{ position: "absolute", left: (1920 - W) / 2, top: (1080 - H) / 2 }}>
          <AppWindow width={W} height={H} shadow={LIGHT.lift} title={<span style={{ fontSize: 15, fontWeight: 700, color: UI.inkSoft }}>Royal Gypsy</span>}>
            <div style={{ position: "absolute", left: 40, right: 40, top: 26, display: "flex", alignItems: "center", gap: 18 }}>
              <span style={{ fontSize: 34, fontWeight: 800, letterSpacing: "-0.03em" }}>Performance</span>
              <div style={{ display: "flex", padding: 4, borderRadius: 12, background: UI.sunken, border: `1px solid ${UI.line}`, fontSize: 14, fontWeight: 700 }}>
                {["7 days", "30 days", "90 days"].map((d) => (
                  <span key={d} style={{ padding: "6px 14px", borderRadius: 9, background: d === "30 days" ? UI.surface : "transparent", color: d === "30 days" ? UI.ink : UI.muted, boxShadow: d === "30 days" ? SHADOW.soft : undefined }}>
                    {d}
                  </span>
                ))}
              </div>
            </div>

            {/* KPIs */}
            {KPIS.map((k, i) => (
              <div key={k.label} style={{ position: "absolute", left: 40 + i * 372, top: 84, width: 352, height: 124, background: UI.surface, border: `1px solid ${UI.line}`, borderRadius: 16, padding: "18px 22px", display: "flex", flexDirection: "column", gap: 8, ...css(enter(f, 6 + i * 3, { y: 24, dur: 12 })) }}>
                <span style={{ fontSize: 15, fontWeight: 650, color: UI.muted }}>{k.label}</span>
                <div style={{ display: "flex", alignItems: "baseline", justifyContent: "space-between" }}>
                  <span style={{ fontSize: 42, fontWeight: 800, letterSpacing: "-0.03em", fontVariantNumeric: "tabular-nums" }}>{k.fmt(count(f, 8 + i * 3, 26, k.to))}</span>
                  <Badge tone="success" icon={ArrowUpRight} size={13}>{k.delta}</Badge>
                </div>
              </div>
            ))}

            {/* Reach over time */}
            <div style={{ position: "absolute", left: 40, top: 228, width: 980, height: 420, background: UI.surface, border: `1px solid ${UI.line}`, borderRadius: 16, padding: "22px 26px", ...css(enter(f, 10, { y: 24, dur: 14 })) }}>
              <span style={{ fontSize: 18, fontWeight: 700 }}>Reach over time</span>
              <svg width={CHART.w + 20} height={CHART.h + 40} style={{ position: "absolute", left: 50, top: 70, overflow: "visible" }}>
                <defs>
                  <linearGradient id="area" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor={UI.primary} stopOpacity={0.22} />
                    <stop offset="100%" stopColor={UI.primary} stopOpacity={0} />
                  </linearGradient>
                  <clipPath id="reveal">
                    <rect x={0} y={-20} width={CHART.w * draw + 2} height={CHART.h + 40} />
                  </clipPath>
                </defs>
                {[0, 0.25, 0.5, 0.75, 1].map((g) => (
                  <line key={g} x1={0} x2={CHART.w} y1={CHART.h * g} y2={CHART.h * g} stroke={UI.line} strokeWidth={1} />
                ))}
                <path d={`${LINE} L ${CHART.w} ${CHART.h} L 0 ${CHART.h} Z`} fill="url(#area)" clipPath="url(#reveal)" />
                <path d={LINE} fill="none" stroke={UI.primary} strokeWidth={4} strokeLinecap="round" strokeDasharray={path.strokeDasharray} strokeDashoffset={path.strokeDashoffset} />
                {draw > 0.98 && <circle cx={CHART.w} cy={CHART.h - POINTS[POINTS.length - 1] * CHART.h} r={8} fill={UI.primary} stroke="#fff" strokeWidth={3} />}
                {["Week 1", "Week 2", "Week 3", "Week 4"].map((w, i) => (
                  <text key={w} x={(i / 3) * CHART.w} y={CHART.h + 30} fontSize={14} fill={UI.faint} textAnchor={i === 0 ? "start" : i === 3 ? "end" : "middle"} fontFamily={FONT}>
                    {w}
                  </text>
                ))}
              </svg>
            </div>

            {/* What's working */}
            <div style={{ position: "absolute", left: 1044, top: 228, width: 476, height: 420, background: UI.surface, border: `1px solid ${UI.line}`, borderRadius: 16, padding: "22px 24px", display: "flex", flexDirection: "column", gap: 16, ...css(enter(f, 12, { y: 24, dur: 14 })) }}>
              <span style={{ display: "flex", alignItems: "center", gap: 10, fontSize: 18, fontWeight: 700 }}>
                <Sparkles size={18} color={UI.primary} /> What's working
              </span>
              {LEARNINGS.map((l, i) => (
                <div key={l.text} style={{ display: "flex", gap: 14, alignItems: "flex-start", padding: 14, borderRadius: 14, background: UI.sunken, ...css(enter(f, whatAt + i * 6, { x: 40, y: 0, dur: 12 })) }}>
                  <IconTile icon={TrendingUp} size={40} tone="success" />
                  <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                    <span style={{ fontSize: 17, fontWeight: 650, lineHeight: 1.3 }}>{l.text}</span>
                    <span>
                      <Badge tone={l.sign === "Strong sign" ? "success" : "neutral"} size={12}>{l.sign}</Badge>
                    </span>
                  </div>
                </div>
              ))}
            </div>

            {/* Back into next week's plan */}
            <div style={{ position: "absolute", left: 40, right: 40, top: 668, height: 96, background: UI.primarySoft, borderRadius: 16, display: "flex", alignItems: "center", gap: 18, padding: "0 26px", ...css(enter(f, smarterAt - 2, { y: 24, dur: 12 })) }}>
              <span style={{ display: "grid", placeItems: "center", width: 52, height: 52, borderRadius: 14, background: UI.primary, color: "#fff" }}>
                <RefreshCw size={26} strokeWidth={2.4} style={{ transform: `rotate(${f * 6}deg)` }} />
              </span>
              <div style={{ display: "flex", flexDirection: "column", gap: 3 }}>
                <span style={{ fontSize: 20, fontWeight: 800, color: UI.primaryInk }}>Next week's plan uses what worked</span>
                <span style={{ fontSize: 15, color: UI.primaryInk, opacity: 0.75 }}>The Planner reads these learnings every week</span>
              </div>
              <div style={{ flex: 1 }} />
              <div style={{ display: "flex", alignItems: "flex-end", gap: 12, height: 70 }}>
                {[0.35, 0.52, 0.7, 0.95].map((h, i) => {
                  const g = prog(f, smarterAt + 4 + i * 4, 12, OUT);
                  return (
                    <div key={i} style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 4 }}>
                      <div style={{ width: 42, height: 56 * h * g, borderRadius: 8, background: i === 3 ? UI.primary : "rgba(47,69,197,0.35)" }} />
                      <span style={{ fontSize: 12, fontWeight: 700, color: UI.primaryInk }}>W{i + 1}</span>
                    </div>
                  );
                })}
              </div>
            </div>
          </AppWindow>
        </div>
      </Stage>

      <Sfx at={0} name="k-maximize_008" volume={0.35} />
      {[0, 1, 2, 3].map((i) => (
        <Sfx key={i} at={8 + i * 3 + 22} name="tick" volume={0.18} />
      ))}
      <Sfx at={studiesAt} name="swoosh" volume={0.3} />
      <Sfx at={whatAt} name="pop" volume={0.32} />
      <Sfx at={smarterAt - 2} name="k-maximize_004" volume={0.32} />
      {[0, 1, 2, 3].map((i) => (
        <Sfx key={i} at={smarterAt + 4 + i * 4} name="k-pluck_001" volume={0.14 + i * 0.04} rate={1 + i * 0.12} />
      ))}
    </AbsoluteFill>
  );
}
