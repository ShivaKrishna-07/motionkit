// Hold and talk. One big button in the middle with the crew around it; a finger holds it, rings of sound spread
// out, and each friend lights up with live audio bars as the ring reaches them. A walkie-talkie, in the chat.
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { Mic, Radio } from "lucide-react";
import { SceneShell } from "../../../kit/SceneShell";
import { CLAMP, css, enter, GLIDE, mix, prog, spr } from "../../../engine/motion";
import { Sfx, useScene } from "../../../engine/film";
import { C, FONT, UI } from "../theme";
import { Avatar, Finger, PEOPLE, Pill, type Who } from "../ui";

const BTN = { x: 960, y: 500, r: 140 };
const FRIENDS: { who: Who; x: number; y: number }[] = [
  { who: "maya", x: 470, y: 300 },
  { who: "leo", x: 420, y: 680 },
  { who: "sofia", x: 960, y: 900 },
  { who: "arjun", x: 1450, y: 300 },
  { who: "zoe", x: 1500, y: 680 },
];
const RIPPLE = 16;

export function Talk() {
  const f = useCurrentFrame();
  const S = useScene("talk");
  const holdAt = S.word(5);
  const walkieAt = S.word(10);
  const releaseAt = S.end() - 4;
  const held = f >= holdAt && f < releaseAt;
  const press = interpolate(f, [holdAt - 3, holdAt + 2, releaseAt - 2, releaseAt + 4], [0, 1, 1, 0], CLAMP);
  const fingerOn = interpolate(f, [S.word(4) - 6, S.word(4) + 4, releaseAt + 2, releaseAt + 10], [0, 1, 1, 0], CLAMP);
  const fy = mix(BTN.y + 320, BTN.y + 20, prog(f, S.word(4) - 6, 14, GLIDE));
  const seconds = Math.max(0, Math.floor((Math.min(f, releaseAt) - holdAt) / 30));
  const pill = spr(f, walkieAt, { damping: 12, stiffness: 220 });

  return (
    <SceneShell enter="whipL" leave="push" inFrames={10} outFrames={12} drift={0.03}>
      <AbsoluteFill style={{ fontFamily: FONT }}>
        {/* Rings of sound while it's held */}
        {
          Array.from({ length: 6 }, (_, k) => {
            const born = holdAt + k * RIPPLE;
            const t = (f - born) / 60;
            if (t <= 0 || t >= 1 || born > releaseAt) return null;
            const r = mix(BTN.r, 900, t);
            return <div key={k} style={{ position: "absolute", left: BTN.x - r, top: BTN.y - r, width: 2 * r, height: 2 * r, borderRadius: 999, border: `${mix(6, 2, t)}px solid rgba(63,91,255,${0.45 * (1 - t)})` }} />;
          })}

        {/* The crew, lighting up as the sound reaches them */}
        {FRIENDS.map((p, i) => {
          const dist = Math.hypot(p.x - BTN.x, p.y - BTN.y);
          const reach = holdAt + ((dist - BTN.r) / (900 - BTN.r)) * 60;
          const lit = f >= reach && f < releaseAt + 8 ? prog(f, reach, 6) : 0;
          return (
            <div key={p.who} style={{ position: "absolute", left: p.x - 110, top: p.y - 100, width: 220, padding: "20px 0 18px", borderRadius: 30, background: "#fff", boxShadow: lit ? `0 0 0 ${4 * lit}px ${C.accent}, ${C.lift}` : C.liftSoft, display: "flex", flexDirection: "column", alignItems: "center", gap: 10, ...css(enter(f, 2 + i * 3, { y: 40, dur: 14 })) }}>
              <Avatar who={p.who} size={86} />
              <span style={{ fontSize: 24, fontWeight: 700 }}>{PEOPLE[p.who].name}</span>
              <div style={{ display: "flex", gap: 5, height: 28, alignItems: "center" }}>
                {Array.from({ length: 7 }, (_, b) => {
                  const h = lit ? 6 + 22 * Math.abs(Math.sin(f / 3.2 + b * 1.3 + i)) * lit : 6;
                  return <span key={b} style={{ width: 6, height: h, borderRadius: 4, background: lit ? C.accent : UI.line }} />;
                })}
              </div>
            </div>
          );
        })}

        {/* The button */}
        <div style={{ position: "absolute", left: BTN.x - BTN.r, top: BTN.y - BTN.r, width: 2 * BTN.r, height: 2 * BTN.r, borderRadius: 999, background: held ? C.accent : UI.ink, display: "grid", placeItems: "center", transform: `scale(${spr(f, 0, { damping: 14, stiffness: 160 }) * (1 - 0.08 * press)})`, boxShadow: held ? `0 0 0 ${14 + 8 * Math.abs(Math.sin(f / 5))}px rgba(63,91,255,0.18), 0 30px 70px rgba(63,91,255,0.4)` : "0 30px 70px rgba(23,23,30,0.3)" }}>
          <Mic size={120} color="#fff" strokeWidth={2.2} style={{ transform: `scale(${held ? 1 + 0.06 * Math.sin(f / 3) : 1})` }} />
        </div>
        <div style={{ position: "absolute", left: 0, right: 0, top: BTN.y + BTN.r + 34, display: "flex", justifyContent: "center", fontSize: 38, fontWeight: 800, letterSpacing: "-0.03em", color: held ? C.accent : C.ink }}>
          {held ? `Talking to Weekend Crew · 0:0${seconds}` : f >= releaseAt ? "Heard live by 5 friends" : "Hold to talk"}
        </div>
        <div style={{ position: "absolute", left: 0, right: 0, top: 60, display: "flex", justifyContent: "center", opacity: Math.min(1, pill * 2) }}>
          <span style={{ transform: `scale(${pill})` }}>
            <Pill tone="ink" size={32} icon={<Radio size={30} />}>Instant Talk</Pill>
          </span>
        </div>
        <Finger x={BTN.x + 30} y={fy} press={press} ring={prog(f, holdAt, 16, (t) => t)} opacity={fingerOn} />

        <Sfx at={2} name="swoosh" volume={0.4} />
        <Sfx at={holdAt} name="k-bong_001" volume={0.9} />
        <Sfx at={holdAt + 1} name="k-toggle_002" volume={0.6} />
        {FRIENDS.map((p, i) => {
          const dist = Math.hypot(p.x - BTN.x, p.y - BTN.y);
          return <Sfx key={i} at={holdAt + ((dist - BTN.r) / (900 - BTN.r)) * 60} name="k-pluck_001" volume={0.6} rate={1 + i * 0.06} />;
        })}
        <Sfx at={walkieAt} name="k-select_003" volume={0.7} />
        <Sfx at={releaseAt} name="k-bong_001" volume={0.8} rate={0.85} />
        <Sfx at={S.frames - 14} name="swell" volume={0.07} />
      </AbsoluteFill>
    </SceneShell>
  );
}
