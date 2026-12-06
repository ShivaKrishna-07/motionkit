// 19.7–24.1 s. "Prodo's agents read your site, your socials, and your competitors' ads," The four research
// agents (modules/onboarding/steps/progress/AgentCard) come alive on the words that name their job,
// with what they really found for Royal Gypsy: 7 products, the brand's colours and its Fraunces type.
import type { ReactNode } from "react";
import { AbsoluteFill, Img, interpolate, useCurrentFrame } from "remotion";
import { BookOpen, Check, Clock, Globe, Loader2, Palette, TrendingUp, type LucideIcon } from "lucide-react";
import { DARK, FONT, RG, SERIF, SHADOW, UI } from "../theme";
import { both, CLAMP, css, enter, exit, mix, prog, spr, Stage } from "../../../engine/motion";
import { Sfx, useScene } from "../../../engine/film";
import { Badge, IconTile } from "../ui/kit";
import { asset } from "../asset";

type State = "queued" | "running" | "done";

function AgentCard({ icon, name, task, state, line, steps, spin, children }: { icon: LucideIcon; name: string; task: string; state: State; line: string; steps: number; spin: number; children?: ReactNode }) {
  const badge = state === "queued" ? { tone: "neutral" as const, icon: Clock, label: "Waiting" } : state === "running" ? { tone: "primary" as const, icon: Loader2, label: "Working" } : { tone: "success" as const, icon: Check, label: "Done" };
  return (
    <div style={{ width: 390, height: 330, background: UI.surface, border: `1.5px solid ${state === "running" ? "rgba(47,69,197,0.45)" : UI.line}`, borderRadius: 18, boxShadow: SHADOW.float, padding: 24, display: "flex", flexDirection: "column", gap: 12, color: UI.ink }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
        <IconTile icon={icon} size={50} />
        <Badge tone={badge.tone} icon={badge.icon} spin={state === "running" ? spin : undefined} size={14}>
          {badge.label}
        </Badge>
      </div>
      <div style={{ display: "flex", flexDirection: "column", gap: 5 }}>
        <span style={{ fontSize: 21, fontWeight: 700, letterSpacing: "-0.01em" }}>{name}</span>
        <span style={{ fontSize: 14.5, color: UI.muted, lineHeight: 1.4 }}>{task}</span>
      </div>
      <span style={{ fontSize: 16, color: UI.inkSoft, minHeight: 44, lineHeight: 1.35, fontWeight: 600 }}>{line}</span>
      <div style={{ flex: 1, display: "flex", alignItems: "flex-end" }}>{children}</div>
      <span style={{ fontSize: 13, color: UI.faint }}>{steps > 0 ? `${steps} steps done` : " "}</span>
    </div>
  );
}

type Moments = { agentsAt: number; siteAt: number; socialsAt: number; rivalsAt: number; strategistAt: number };

/** The newest steps on top, each sliding in and pushing the others down */
function Feed({ f, at, leave }: { f: number; at: Moments; leave: number }) {
  const steps = [
    { who: "Visual Identity Analyst", what: "Made the logo's light and dark versions", at: at.agentsAt + 10 },
    { who: "Website Analyst", what: "Read royal-gypsy.com/collections/kaftans", at: at.siteAt + 6 },
    { who: "Visual Identity Analyst", what: "Found the brand colours and the Fraunces font", at: at.agentsAt + 40 },
    { who: "Social & Market Analyst", what: "Reading your Instagram posts", at: at.socialsAt + 6 },
    { who: "Website Analyst", what: "Found Holly, Wings of Avalon and 5 more products", at: at.siteAt + 24 },
    { who: "Social & Market Analyst", what: "Read 12 Meta ads from a competitor", at: at.rivalsAt + 6 },
    { who: "Brand Strategist", what: "Started writing your Brand Bible", at: at.strategistAt },
  ].sort((a, b) => a.at - b.at);
  const shown = steps.filter((s) => s.at <= f).reverse().slice(0, 4);
  const slide = shown.length ? prog(f, shown[0].at, 10) : 1;
  const look = both(enter(f, 14, { y: 40, dur: 14 }), exit(f, leave, { dur: 10, y: -30 }));
  return (
    <div style={{ position: "absolute", left: 141, top: 716, width: 1638, height: 220, borderRadius: 20, background: "rgba(255,255,255,0.045)", border: "1px solid rgba(255,255,255,0.1)", padding: "18px 26px", overflow: "hidden", ...css(look) }}>
      <span style={{ display: "flex", alignItems: "center", gap: 10, fontSize: 14, fontWeight: 800, letterSpacing: "0.14em", color: DARK.faint }}>
        <span style={{ width: 8, height: 8, borderRadius: 99, background: "#4cc38a", boxShadow: `0 0 ${8 + 5 * Math.sin(f / 4)}px #4cc38a` }} />
        LIVE ACTIVITY
      </span>
      <div style={{ position: "relative", marginTop: 12 }}>
        {shown.map((s, k) => {
          const y = (k - (1 - slide)) * 42;
          return (
            <div key={s.who + s.what} style={{ position: "absolute", left: 0, right: 0, top: y, height: 38, display: "flex", alignItems: "center", gap: 14, fontSize: 19, opacity: k === 0 ? slide : 1 - k * 0.18 }}>
              <span style={{ width: 230, fontWeight: 800, color: DARK.ink, whiteSpace: "nowrap" }}>{s.who}</span>
              <span style={{ color: DARK.soft, fontWeight: 600 }}>{s.what}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export function Research() {
  const f = useCurrentFrame();
  const S = useScene("research");
  const agentsAt = S.word(1);
  const siteAt = S.word(4);
  const socialsAt = S.word(6);
  const rivalsAt = S.word(9);
  const strategistAt = S.word(10) + 6;
  const spin = f * 12;

  const visual: State = f < agentsAt ? "queued" : f < agentsAt + 68 ? "running" : "done";
  const website: State = f < siteAt ? "queued" : f < siteAt + 56 ? "running" : "done";
  const social: State = f < socialsAt ? "queued" : "running";
  const strategist: State = f < strategistAt ? "queued" : "running";

  const steps = (from: number, every: number) => Math.max(0, Math.floor((f - from) / every));
  const head = both(enter(f, 0, { y: 30 }), exit(f, S.frames, { dur: 9 }));

  const cards = [
    {
      icon: Globe,
      name: "Website Analyst",
      task: "Reads your website for products, services, prices, offers and reviews.",
      state: website,
      line: website === "queued" ? "Starting soon…" : f < siteAt + 22 ? "Reading royal-gypsy.com…" : "Found 7 products, with their prices and photos",
      steps: website === "queued" ? 0 : Math.min(15, steps(siteAt, 4)),
      extra: (
        <div style={{ display: "flex", gap: 8 }}>
          {["product-wings-of-avalon.jpg", "product-holly.jpg", "078.jpg", "079.jpg"].map((src, i) => {
            const t = spr(f, siteAt + 22 + i * 4, { damping: 14, stiffness: 180 });
            return <Img key={src} src={asset(`ads/${src}`)} style={{ width: 62, height: 62, objectFit: "cover", borderRadius: 10, opacity: Math.min(1, t * 2), transform: `scale(${mix(0.5, 1, t)})` }} />;
          })}
        </div>
      ),
    },
    {
      icon: Palette,
      name: "Visual Identity Analyst",
      task: "Builds your brand kit: colours, fonts, logo versions and photo style.",
      state: visual,
      line: visual === "queued" ? "Starting soon…" : f < agentsAt + 40 ? "Reading the logo and the homepage design…" : "Brand kit: 6 colours and the Fraunces font",
      steps: visual === "queued" ? 0 : Math.min(9, steps(agentsAt, 7)),
      extra: (
        <div style={{ display: "flex", alignItems: "center", gap: 7 }}>
          {RG.palette.map((c, i) => {
            const t = spr(f, agentsAt + 8 + i * 5, { damping: 12, stiffness: 200 });
            return <span key={c} style={{ width: 36, height: 36, borderRadius: 999, background: c, border: "2px solid #fff", boxShadow: "0 2px 6px rgba(0,0,0,0.18)", transform: `scale(${t})` }} />;
          })}
          <span style={{ marginLeft: 6, fontFamily: SERIF, fontSize: 30, color: UI.ink, opacity: prog(f, agentsAt + 40, 10), transform: `translateY(${mix(10, 0, prog(f, agentsAt + 40, 10))}px)` }}>Aa</span>
        </div>
      ),
    },
    {
      icon: TrendingUp,
      name: "Social & Market Analyst",
      task: "Measures your posts and studies your competitors, their ads and hooks.",
      state: social,
      line: social === "queued" ? "Starting soon…" : f < rivalsAt ? "Reading your Instagram posts…" : "Studying 5 competitors and their ads",
      steps: social === "queued" ? 0 : steps(socialsAt, 5),
      extra: (
        <div style={{ display: "flex", height: 70, position: "relative", width: 200 }}>
          {[0, 1, 2, 3].map((i) => {
            const t = spr(f, rivalsAt + i * 4, { damping: 14, stiffness: 170 });
            return (
              <div key={i} style={{ position: "absolute", left: i * 44, width: 54, height: 68, borderRadius: 8, background: ["#e9e4dc", "#dfe6ef", "#efe2e2", "#e4ece4"][i], border: `1px solid ${UI.line}`, boxShadow: "0 4px 10px rgba(0,0,0,0.12)", opacity: Math.min(1, t * 2), transform: `rotate(${(i - 1.5) * 6}deg) translateY(${mix(20, 0, t)}px)`, display: "grid", placeItems: "center" }}>
                <span style={{ fontSize: 10, fontWeight: 800, color: UI.faint, letterSpacing: "0.06em" }}>AD</span>
              </div>
            );
          })}
        </div>
      ),
    },
    {
      icon: BookOpen,
      name: "Brand Strategist",
      task: "Writes your Brand Bible: positioning, tone, personas and content pillars.",
      state: strategist,
      line: strategist === "queued" ? "Starting soon…" : "Writing your Brand Bible…",
      steps: strategist === "queued" ? 0 : steps(strategistAt, 6),
      extra: null,
    },
  ];

  return (
    <AbsoluteFill style={{ fontFamily: FONT }}>
      <div style={{ position: "absolute", left: 141, top: 112, display: "flex", flexDirection: "column", gap: 10, ...css(head) }}>
        <span style={{ fontSize: 56, fontWeight: 800, letterSpacing: "-0.04em", color: DARK.ink }}>We're researching your brand</span>
        <span style={{ fontSize: 22, fontWeight: 600, color: DARK.soft, display: "flex", alignItems: "center", gap: 10 }}>
          <span style={{ width: 10, height: 10, borderRadius: 99, background: DARK.accent, boxShadow: `0 0 ${10 + 6 * Math.sin(f / 4)}px ${DARK.accent}` }} />
          royal-gypsy.com · four agents at work
        </span>
      </div>

      <Stage rx={interpolate(f, [0, S.frames], [9, 3], CLAMP)} ry={interpolate(f, [0, S.frames], [7, -5], CLAMP)} x={interpolate(f, [0, S.frames], [50, -50], CLAMP)} y={-28} scale={interpolate(f, [0, S.frames], [1.03, 1.08], CLAMP)}>
        {cards.map((c, i) => {
          const look = both(enter(f, 2 + i * 5, { y: 90, dur: 16, blur: 10 }), exit(f, S.frames - 1 + i, { dur: 10, y: -40 }));
          return (
            <div key={c.name} style={{ position: "absolute", left: 141 + i * 416, top: 330, ...css(look) }}>
              <AgentCard icon={c.icon} name={c.name} task={c.task} state={c.state} line={c.line} steps={c.steps} spin={spin}>
                {c.extra}
              </AgentCard>
            </div>
          );
        })}
      </Stage>

      {/* The live activity feed under the cards, as on the real progress page */}
      <Feed f={f} at={{ agentsAt, siteAt, socialsAt, rivalsAt, strategistAt }} leave={S.frames} />

      <Sfx at={2} name="k-maximize_004" volume={0.4} />
      <Sfx at={agentsAt} name="k-select_003" volume={0.35} />
      {RG.palette.map((_, i) => (
        <Sfx key={i} at={agentsAt + 8 + i * 5} name="tick" volume={0.16} />
      ))}
      <Sfx at={siteAt} name="k-toggle_002" volume={0.35} />
      <Sfx at={siteAt + 22} name="k-pluck_001" volume={0.3} />
      <Sfx at={socialsAt} name="k-select_003" volume={0.3} />
      <Sfx at={rivalsAt} name="pop" volume={0.3} />
      <Sfx at={agentsAt + 68} name="k-confirmation_002" volume={0.3} />
      <Sfx at={strategistAt} name="k-toggle_002" volume={0.3} />
    </AbsoluteFill>
  );
}
