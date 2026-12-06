// Version 2. "And it never goes over your budget." The Credits screen (modules/insights CreditsPage): the month's
// use against the budget, what it went on, and the rule behind it: nothing starts without enough credits.
// The figures follow config/credits.ts: 3 videos (70 each), 4 image ads (8 each) and the weekly plan (2).
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { Calendar, Clapperboard, Coins, Image as ImageIcon, ShieldCheck } from "lucide-react";
import { FONT, LIGHT, OUT, UI } from "../../theme";
import { both, CLAMP, count, css, enter, exit, mix, prog, spr, Stage } from "../../../../engine/motion";
import { Sfx, useScene } from "../../../../engine/film";
import { Badge, IconTile } from "../../ui/kit";

const BUDGET = 900;
const USED = 244;
const ROWS = [
  { icon: Clapperboard, label: "3 videos", credits: 210 },
  { icon: ImageIcon, label: "4 image ads", credits: 32 },
  { icon: Calendar, label: "This week's plan", credits: 2 },
];
const W = 1240;
const H = 520;

export function Budget() {
  const f = useCurrentFrame();
  const S = useScene("budget");
  const neverAt = S.word(2);
  const budgetAt = S.word(6);
  const look = both(enter(f, 0, { y: 70, dur: 16, blur: 10 }), exit(f, S.frames, { dur: 10, y: -30 }));
  const fill = prog(f, 8, 26, OUT);
  const used = Math.round(count(f, 8, 26, USED));
  const limitPulse = interpolate(f, [budgetAt, budgetAt + 5, budgetAt + 20], [0, 1, 0.3], CLAMP);
  const shield = spr(f, neverAt, { damping: 12, stiffness: 220 });

  return (
    <AbsoluteFill style={{ fontFamily: FONT }}>
      <Stage rx={interpolate(f, [0, S.frames], [6, 2])} ry={interpolate(f, [0, S.frames], [-4, 3])} scale={interpolate(f, [0, S.frames], [0.97, 1.03])}>
        <div style={{ position: "absolute", left: (1920 - W) / 2, top: (1080 - H) / 2, width: W, height: H, borderRadius: 24, background: UI.surface, boxShadow: LIGHT.lift, padding: 40, color: UI.ink, ...css(look) }}>
          <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
            <IconTile icon={Coins} size={52} />
            <span style={{ fontSize: 36, fontWeight: 800, letterSpacing: "-0.03em" }}>Credits</span>
            <div style={{ flex: 1 }} />
            <Badge size={15}>December</Badge>
          </div>

          {/* The month against the budget */}
          <div style={{ marginTop: 34, display: "flex", alignItems: "baseline", gap: 14 }}>
            <span style={{ fontSize: 76, fontWeight: 800, letterSpacing: "-0.04em", lineHeight: 1, fontVariantNumeric: "tabular-nums" }}>{used}</span>
            <span style={{ fontSize: 24, fontWeight: 650, color: UI.muted }}>of your {BUDGET} credits used this month</span>
          </div>
          <div style={{ position: "relative", marginTop: 22, height: 26, borderRadius: 99, background: UI.sunken, border: `1px solid ${UI.line}` }}>
            <div style={{ width: `${(USED / BUDGET) * 100 * fill}%`, height: "100%", borderRadius: 99, background: `linear-gradient(90deg, ${UI.primary}, #7b8cf5)` }} />
            {/* The budget line it never crosses */}
            <div style={{ position: "absolute", right: -2, top: -14, bottom: -14, width: 4, borderRadius: 4, background: LIGHT.ink, boxShadow: `0 0 0 ${6 * limitPulse}px rgba(47,69,197,${0.25 * limitPulse})` }} />
          </div>
          <div style={{ display: "flex", justifyContent: "flex-end", marginTop: 14 }}>
            <span style={{ opacity: Math.min(1, shield * 2), transform: `scale(${mix(0.6, 1, Math.min(1.1, shield))})`, transformOrigin: "100% 50%" }}>
              <Badge tone="success" icon={ShieldCheck} size={18}>Never goes over</Badge>
            </span>
          </div>

          {/* What it went on */}
          <div style={{ display: "flex", gap: 18, marginTop: 20 }}>
            {ROWS.map((r, i) => (
              <div key={r.label} style={{ flex: 1, display: "flex", alignItems: "center", gap: 14, padding: "16px 18px", borderRadius: 16, background: UI.sunken, ...css(enter(f, 14 + i * 5, { y: 20, dur: 12 })) }}>
                <IconTile icon={r.icon} size={44} />
                <div style={{ display: "flex", flexDirection: "column", gap: 2 }}>
                  <span style={{ fontSize: 18, fontWeight: 700 }}>{r.label}</span>
                  <span style={{ fontSize: 16, color: UI.muted, fontVariantNumeric: "tabular-nums" }}>{r.credits} credits</span>
                </div>
              </div>
            ))}
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 12, marginTop: 26, fontSize: 19, fontWeight: 700, color: UI.success, ...css(enter(f, neverAt + 6, { y: 12, dur: 10 })) }}>
            <ShieldCheck size={22} /> Nothing starts without enough credits.
          </div>
        </div>
      </Stage>

      <Sfx at={0} name="k-maximize_004" volume={0.35} />
      {[0, 1, 2, 3].map((i) => (
        <Sfx key={i} at={10 + i * 5} name="tick" volume={0.2} />
      ))}
      <Sfx at={neverAt} name="k-confirmation_002" volume={0.4} />
    </AbsoluteFill>
  );
}
