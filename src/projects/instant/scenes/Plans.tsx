// Fifty messages into one plan. The crew's trip debate bursts onto the screen as dozens of bubbles; on "into"
// they're pulled into the middle and become one plan card with three dates; the crew's faces fly onto the
// options as they vote, the bars grow, and the winning weekend lights up.
import { AbsoluteFill, interpolate, random, useCurrentFrame } from "remotion";
import { Check, MapPin } from "lucide-react";
import { SceneShell } from "../../../kit/SceneShell";
import { CLAMP, IN, mix, prog, spr } from "../../../engine/motion";
import { Sfx, useScene } from "../../../engine/film";
import { C, FONT, UI } from "../theme";
import { Avatar, Bloom, Pill, type Who } from "../ui";

const CHAOS = ["Goa?", "what dates", "I can't do the 7th", "beach!!", "budget?", "mountains??", "who's driving", "14th?", "21st works", "Manali maybe", "too cold", "flights are cheap rn", "I'm in", "wait which weekend", "vote?", "lol", "ok but where", "not April", "need to check", "GOA GOA GOA", "send the link", "hotel or villa?", "villa", "how much each", "fine", "same", "????", "can we decide"];
const COLS = 7;
const ROWS = 4;

const OPTIONS = ["Fri 14 – Sun 16 March", "Fri 21 – Sun 23 March", "Fri 4 – Sun 6 April"];
const VOTES: { who: Who; option: number }[] = [
  { who: "maya", option: 0 },
  { who: "leo", option: 0 },
  { who: "arjun", option: 1 },
  { who: "sofia", option: 0 },
  { who: "zoe", option: 0 },
  { who: "kai", option: 0 },
];
const CARD = { x: 960 - 420, y: 230, w: 840 };

export function Plans() {
  const f = useCurrentFrame();
  const S = useScene("plans");
  const turnAt = S.word(4);
  const fiftyAt = S.word(5);
  const intoAt = S.word(7);
  const planAt = S.word(8);
  const voteAt = S.word(10);
  const winAt = S.word(13) + 4;
  const pull = 0.22 * prog(f, turnAt, intoAt - turnAt) + 0.78 * prog(f, intoAt, 10, IN);
  const card = spr(f, planAt, { damping: 13, stiffness: 170 });
  const counter = Math.round(interpolate(f, [3, 3 + CHAOS.length * 1.6, fiftyAt], [0, 28, 50], CLAMP));
  const voteFrame = (i: number) => voteAt + i * 5;
  const counts = OPTIONS.map((_, o) => VOTES.filter((v, i) => v.option === o && f >= voteFrame(i) + 8).length);
  const win = spr(f, winAt, { damping: 12, stiffness: 200 });

  return (
    <SceneShell enter="whipL" leave="whipL" inFrames={10} outFrames={9} drift={0.03}>
      <AbsoluteFill style={{ fontFamily: FONT }}>
        {/* The debate */}
        {pull < 1 &&
          CHAOS.map((text, i) => {
            const col = i % COLS;
            const row = Math.floor(i / COLS) % ROWS;
            const hx = 210 + col * 250 + (random(`px${i}`) - 0.5) * 100;
            const hy = 190 + row * 220 + (random(`py${i}`) - 0.5) * 80;
            const at = 3 + i * 1.6;
            const t = spr(f, at, { damping: 13, stiffness: 240 });
            const x = mix(hx, 960, pull);
            const y = mix(hy, 540, pull);
            const out = i % 3 === 0;
            return (
              <div key={i} style={{ position: "absolute", left: x, top: y, transform: `translate(-50%, -50%) scale(${t * mix(1, 0.2, pull)}) rotate(${(random(`pr${i}`) - 0.5) * 10 * (1 - pull)}deg)`, opacity: Math.min(1, t * 2) * (1 - prog(f, intoAt + 4, 6)), padding: "12px 20px", borderRadius: 22, background: out ? UI.ink : "#fff", color: out ? "#fff" : UI.ink, boxShadow: C.liftSoft, fontSize: 26, fontWeight: 600, whiteSpace: "nowrap" }}>
                {text}
              </div>
            );
          })}
        <div style={{ position: "absolute", left: 0, right: 0, top: 40, display: "flex", justifyContent: "center", opacity: prog(f, 4, 8) * (1 - prog(f, planAt - 4, 8)), zIndex: 5 }}>
          <Pill tone="ink" size={30}>
            <span style={{ fontVariantNumeric: "tabular-nums" }}>{counter}</span> messages about one trip
          </Pill>
        </div>

        {/* The plan */}
        {f >= planAt && (
          <div style={{ position: "absolute", left: CARD.x, top: CARD.y, width: CARD.w, padding: "34px 38px", borderRadius: 40, background: "#fff", boxShadow: C.lift, display: "flex", flexDirection: "column", gap: 18, opacity: Math.min(1, card * 2), transform: `scale(${mix(0.2, 1, card)})` }}>
            <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
              <span style={{ width: 64, height: 64, borderRadius: 20, background: C.accentSoft, display: "grid", placeItems: "center" }}>
                <MapPin size={32} color={C.accent} strokeWidth={2.4} />
              </span>
              <div style={{ display: "flex", flexDirection: "column", flex: 1 }}>
                <span style={{ fontSize: 40, fontWeight: 800, letterSpacing: "-0.035em" }}>Goa trip</span>
                <span style={{ fontSize: 19, fontWeight: 600, color: UI.mutedInk }}>Plan · Weekend Crew · pick a weekend</span>
              </div>
            </div>
            {OPTIONS.map((label, o) => {
              const bar = VOTES.reduce((s, v, i) => s + (v.option === o ? prog(f, voteFrame(i) + 8, 10) : 0), 0) / VOTES.length;
              const winner = o === 0 ? win : 0;
              return (
                <div key={o} style={{ position: "relative", height: 92, borderRadius: 22, border: `3px solid ${winner > 0.5 ? C.accent : UI.line}`, overflow: "hidden", opacity: prog(f, planAt + 4 + o * 3, 8), background: "#fff" }}>
                  <div style={{ position: "absolute", left: 0, top: 0, bottom: 0, width: `${bar * 100}%`, background: o === 0 ? `rgba(63,91,255,${0.12 + 0.1 * winner})` : UI.muted }} />
                  <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", gap: 16, padding: "0 22px" }}>
                    <span style={{ width: 34, height: 34, borderRadius: 99, border: `3px solid ${winner > 0.5 ? C.accent : UI.line}`, background: winner > 0.5 ? C.accent : "#fff", display: "grid", placeItems: "center" }}>
                      {winner > 0.5 && <Check size={20} color="#fff" strokeWidth={3.4} style={{ transform: `scale(${winner})` }} />}
                    </span>
                    <span style={{ fontSize: 30, fontWeight: 700, flex: 1 }}>{label}</span>
                    <div style={{ display: "flex" }}>
                      {VOTES.map((v, i) => (v.option === o && f >= voteFrame(i) + 8 ? <Avatar key={v.who} who={v.who} size={44} style={{ marginLeft: -12, boxShadow: "0 0 0 3px #fff" }} /> : null))}
                    </div>
                    <span style={{ width: 40, textAlign: "right", fontSize: 30, fontWeight: 800, color: o === 0 ? C.accent : UI.mutedInk, fontVariantNumeric: "tabular-nums" }}>{counts[o]}</span>
                  </div>
                </div>
              );
            })}
            <div style={{ display: "flex", justifyContent: "center", height: 50, alignItems: "center" }}>
              {f >= winAt && (
                <span style={{ transform: `scale(${win})` }}>
                  <Pill tone="green" size={24} icon={<Check size={22} strokeWidth={3} />}>5 of 6 going · 14–16 March</Pill>
                </span>
              )}
            </div>
          </div>
        )}

        {/* The votes, flying in */}
        {VOTES.map((v, i) => {
          const t = prog(f, voteFrame(i), 8);
          if (t <= 0 || t >= 1) return null;
          const from = [[200, 900], [1720, 900], [200, 200], [1720, 200], [960, 1060], [1720, 560]][i];
          const to = [CARD.x + CARD.w - 140, CARD.y + 116 + v.option * 110 + 46];
          return <Avatar key={v.who} who={v.who} size={70} style={{ position: "absolute", left: mix(from[0], to[0], t) - 35, top: mix(from[1], to[1], t) - 35, boxShadow: C.liftSoft, transform: `scale(${mix(1.2, 0.65, t)})` }} />;
        })}
        <Bloom at={planAt} dur={14} strength={0.6} />

        {CHAOS.map((_, i) => (i % 2 === 0 ? <Sfx key={i} at={3 + i * 1.6} name={i % 4 ? "k-tick_002" : "pop"} volume={0.45} /> : null))}
        <Sfx at={turnAt} name="swell" volume={0.4} />
        <Sfx at={intoAt} name="whoosh" volume={0.6} />
        <Sfx at={planAt} name="k-drop_002" volume={0.9} />
        <Sfx at={planAt} name="shimmer" volume={0.35} />
        {VOTES.map((_, i) => (
          <Sfx key={i} at={voteFrame(i) + 8} name="k-pluck_001" volume={0.8} rate={1 + i * 0.04} />
        ))}
        <Sfx at={winAt} name="k-confirmation_002" volume={0.7} />
        <Sfx at={S.frames - 10} name="whip" volume={0.6} />
      </AbsoluteFill>
    </SceneShell>
  );
}
