// The three ways a friend falls behind, one card each, the camera gliding from one to the next on its words:
// a four-minute voice note crawling along, a missed video call, and a message in Spanish nobody else can read.
import type { ReactNode } from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { HelpCircle, PhoneMissed, Video } from "lucide-react";
import { SceneShell } from "../../../kit/SceneShell";
import { BlurX, CLAMP, GLIDE, mix, spr } from "../../../engine/motion";
import { Sfx, useScene } from "../../../engine/film";
import { C, FONT, UI } from "../theme";
import { Avatar, Bubble, ChatHeader, VoiceBubble, waveBars, type Who } from "../ui";

const GAP = 820;
const BARS = waveBars("pain-note", 46);

function Card({ children, focus, label }: { children: ReactNode; focus: number; label: string }) {
  return (
    <div style={{ width: 700, display: "flex", flexDirection: "column", alignItems: "center", gap: 30, opacity: mix(0.28, 1, focus), transform: `scale(${mix(0.86, 1, focus)})`, filter: focus < 0.97 ? `blur(${(1 - focus) * 4}px)` : undefined }}>
      <div style={{ height: 330, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 26 }}>{children}</div>
      <span style={{ fontSize: 58, fontWeight: 800, letterSpacing: "-0.04em", color: C.ink }}>{label}</span>
    </div>
  );
}

export function Pain() {
  const f = useCurrentFrame();
  const S = useScene("pain");
  const callAt = S.word(5);
  const friendAt = S.word(8);
  const spanishAt = S.word(13);
  // The camera: card 1, then 2 on "a call", then 3 on "a friend"
  const pan = (g: number) => interpolate(g, [callAt - 12, callAt - 1, friendAt - 10, friendAt + 1], [0, GAP, GAP, 2 * GAP], { ...CLAMP, easing: GLIDE });
  const x = pan(f);
  const speed = Math.abs(pan(f) - pan(f - 1));
  const focus = (i: number) => interpolate(Math.abs(x - i * GAP), [0, GAP * 0.6], [1, 0], CLAMP);

  // Card 1: the voice note, crawling
  const n1 = spr(f, S.word(1) - 4, { damping: 14, stiffness: 180 });
  const crawl = interpolate(f, [S.word(1), S.frames], [0.02, 0.09], CLAMP);
  const played = Math.floor(3 + crawl * 252);
  // Card 2: the missed call, its icon shaking on "missed"
  const n2 = spr(f, callAt, { damping: 13, stiffness: 200 });
  const missed = S.word(7);
  const shake = f >= missed && f < missed + 14 ? Math.sin((f - missed) * 2.4) * 9 * (1 - (f - missed) / 14) : 0;
  // Card 3: Sofía's Spanish, and three friends who can't read it
  const n3 = spr(f, S.word(10), { damping: 14, stiffness: 190 });
  const lost: Who[] = ["kai", "maya", "arjun"];

  return (
    <SceneShell enter="whipL" leave="zoom" inFrames={10} outFrames={10} drift={0.03}>
      <AbsoluteFill style={{ fontFamily: FONT }}>
        <BlurX amount={speed * 0.5}>
          <div style={{ position: "absolute", inset: 0, transform: "scale(1.28)" }}>
          <div style={{ position: "absolute", left: 960 - 350 - x, top: 540 - 215, display: "flex", gap: GAP - 700, alignItems: "flex-start" }}>
            <Card focus={focus(0)} label="4 minutes. Seriously?">
              <div style={{ transform: `scale(${1.75 * mix(0.6, 1, n1)})`, opacity: Math.min(1, n1 * 2), transformOrigin: "50% 50%" }}>
                <VoiceBubble who="leo" dur={`${Math.floor(played / 60)}:${String(played % 60).padStart(2, "0")} / 4:12`} bars={BARS} progress={crawl} playing width={250} time="9:12" />
              </div>
            </Card>

            <Card focus={focus(1)} label="Missed it.">
              <div style={{ width: 600, padding: "30px 34px", borderRadius: 34, background: UI.bg, boxShadow: C.lift, display: "flex", alignItems: "center", gap: 24, opacity: Math.min(1, n2 * 2), transform: `translateY(${mix(60, 0, n2)}px)` }}>
                <div style={{ position: "relative" }}>
                  <Avatar who="leo" size={96} />
                  <span style={{ position: "absolute", right: -6, bottom: -6, width: 44, height: 44, borderRadius: 99, background: "#FDECEC", display: "grid", placeItems: "center", boxShadow: "0 0 0 4px #fff", transform: `translateX(${shake}px)` }}>
                    <PhoneMissed size={24} color={UI.redDeep} strokeWidth={2.6} />
                  </span>
                </div>
                <div style={{ display: "flex", flexDirection: "column", gap: 6, flex: 1 }}>
                  <span style={{ fontSize: 30, fontWeight: 800, color: UI.ink, letterSpacing: "-0.02em" }}>Missed video call</span>
                  <span style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 21, fontWeight: 600, color: UI.redDeep }}>
                    <Video size={20} /> Leo · 3 people joined
                  </span>
                </div>
                <span style={{ minWidth: 40, height: 40, borderRadius: 99, background: UI.redDeep, color: "#fff", fontSize: 20, fontWeight: 800, display: "grid", placeItems: "center", transform: `scale(${spr(f, missed, { damping: 10, stiffness: 260 })})` }}>1</span>
              </div>
            </Card>

            <Card focus={focus(2)} label="Lost in translation.">
              <div style={{ width: 620, borderRadius: 34, background: UI.bg, boxShadow: C.lift, overflow: "hidden", opacity: Math.min(1, n3 * 2), transform: `translateY(${mix(60, 0, n3)}px)` }}>
                <ChatHeader group name="Weekend Crew" status="Maya, Leo, Sofía, Arjun, Zoe" size={1.1} />
                <div style={{ display: "flex", flexDirection: "column", gap: 12, padding: "22px 22px 26px", background: UI.bg }}>
                  <Bubble from="Sofía" size={27} time="9:40">¿Quién viene el sábado? ¡Reservo la casa!</Bubble>
                </div>
              </div>
              <div style={{ display: "flex", gap: 26, marginTop: -6 }}>
                {lost.map((w, i) => {
                  const t = spr(f, spanishAt + i * 4, { damping: 11, stiffness: 240 });
                  return (
                    <div key={w} style={{ position: "relative", opacity: Math.min(1, t * 2), transform: `scale(${mix(0.4, 1, t)})` }}>
                      <Avatar who={w} size={78} />
                      <span style={{ position: "absolute", right: -10, top: -10, width: 36, height: 36, borderRadius: 99, background: "#fff", display: "grid", placeItems: "center", boxShadow: C.liftSoft }}>
                        <HelpCircle size={24} color={C.accent} strokeWidth={2.6} />
                      </span>
                    </div>
                  );
                })}
              </div>
            </Card>
          </div>
          </div>
        </BlurX>

        <Sfx at={S.word(1) - 4} name="pop" volume={0.7} />
        <Sfx at={callAt - 13} name="swoosh" volume={0.5} />
        <Sfx at={callAt} name="k-drop_003" volume={0.8} />
        <Sfx at={missed} name="k-glitch_001" volume={0.8} />
        <Sfx at={friendAt - 11} name="swoosh" volume={0.5} />
        <Sfx at={S.word(10)} name="pop" volume={0.7} />
        {lost.map((_, i) => (
          <Sfx key={i} at={spanishAt + i * 4} name="k-pluck_001" volume={0.7} />
        ))}
        <Sfx at={S.frames - 10} name="whoosh" volume={0.5} />
      </AbsoluteFill>
    </SceneShell>
  );
}
