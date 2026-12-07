// When the call ends, the plan lands in the chat. The call from the last scene fills with the crew, the red
// button is pressed, the call folds into a recap card (the plan, and who does what, ticking off), and the card
// drops into the group chat as the phone rises under it.
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { Check, Sparkles, Video } from "lucide-react";
import { SceneShell } from "../../../kit/SceneShell";
import { CLAMP, GLIDE, IN, mix, prog, spr } from "../../../engine/motion";
import { Sfx, useScene } from "../../../engine/film";
import { C, FONT, UI } from "../theme";
import { Avatar, CALL_BOX, CallWindow, ChatHeader, Finger, MessageBar, Bubble, Phone, type Who } from "../ui";

const TASKS: { who: Who; task: string }[] = [
  { who: "maya", task: "Drives the car" },
  { who: "arjun", task: "Picks up Sofía at the airport" },
  { who: "leo", task: "Brings the speaker" },
  { who: "sofia", task: "Brings snacks" },
];
const PH = { x: 745, y: 100, w: 430, h: 880 };

export function Recap() {
  const f = useCurrentFrame();
  const S = useScene("recap");
  const endAt = S.word(3);
  const planAt = S.word(5);
  const whoAt = S.word(7);
  const landAt = S.word(10);
  const chatAt = S.word(14);
  const grid = prog(f, 2, 14);
  const fold = prog(f, endAt + 2, 14, IN);
  const card = spr(f, endAt + 8, { damping: 15, stiffness: 160 });
  const dock = prog(f, landAt, chatAt - landAt + 2, GLIDE);
  const phone = spr(f, landAt - 2, { damping: 18, stiffness: 120 });
  const fingerOn = interpolate(f, [S.word(0), S.word(0) + 6, endAt + 6, endAt + 12], [0, 1, 1, 0], CLAMP);
  const press = interpolate(f, [endAt - 3, endAt, endAt + 4], [0, 1, 0], CLAMP);
  const endX = CALL_BOX.x + CALL_BOX.w / 2 + 80;
  const endY = CALL_BOX.y + CALL_BOX.h - 69;
  const fx = mix(endX + 160, endX, prog(f, S.word(0), 14, GLIDE));
  // The card's place: big at the centre, then into the chat
  const cardScale = mix(1, 0.41, dock);
  const cardY = mix(0, 160, dock);

  return (
    <SceneShell enter="none" leave="whipL" outFrames={9} drift={0.03}>
      <AbsoluteFill style={{ fontFamily: FONT }}>
        {/* The chat it lands in */}
        <div style={{ position: "absolute", left: PH.x, top: PH.y + (1 - phone) * 1000 }}>
          <Phone width={PH.w} height={PH.h}>
            <ChatHeader group name="Weekend Crew" status="Maya, Leo, Sofía, Arjun, Zoe" />
            <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: 10, padding: "14px 14px", justifyContent: "flex-start" }}>
              <Bubble from="Maya" size={17}>call in 5?</Bubble>
              <Bubble out size={17} ticks="read">joining</Bubble>
              <span style={{ alignSelf: "center", display: "flex", alignItems: "center", gap: 6, padding: "6px 14px", borderRadius: 99, background: UI.muted, fontSize: 13, fontWeight: 700, color: UI.mutedInk }}>
                <Video size={14} /> Video call · 24 min
              </span>
            </div>
            <MessageBar />
          </Phone>
        </div>

        {/* The call, filling up and then folding away */}
        {fold < 1 && (
          <div style={{ position: "absolute", left: CALL_BOX.x, top: CALL_BOX.y, transform: `scale(${mix(1, 0.2, fold)})`, opacity: 1 - prog(f, endAt + 8, 8), transformOrigin: "50% 50%" }}>
            <CallWindow people={["sofia", "maya", "leo", "arjun"]} grid={grid} talking={f < endAt ? (f % 40 < 20 ? "maya" : "leo") : undefined} press={press} />
          </div>
        )}
        <Finger x={fx} y={endY} press={press} ring={prog(f, endAt, 16, (t) => t)} opacity={fingerOn * (1 - fold)} />

        {/* The recap card */}
        {f >= endAt + 8 && (
          <div style={{ position: "absolute", left: 960 - 450, top: 540 - 280, width: 900, transform: `translateY(${cardY}px) scale(${mix(0.3, 1, card) * cardScale})`, opacity: Math.min(1, card * 2), transformOrigin: "50% 50%", padding: "34px 40px", borderRadius: 40, background: "#fff", boxShadow: C.lift, display: "flex", flexDirection: "column", gap: 20 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
              <span style={{ width: 60, height: 60, borderRadius: 18, background: C.accentSoft, display: "grid", placeItems: "center" }}>
                <Sparkles size={30} color={C.accent} />
              </span>
              <span style={{ fontSize: 34, fontWeight: 800, letterSpacing: "-0.03em", flex: 1 }}>Call recap</span>
              <span style={{ fontSize: 20, fontWeight: 600, color: UI.mutedInk }}>24 min · 4 people</span>
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: 6, padding: "18px 22px", borderRadius: 22, background: C.accentSoft }}>
              <span style={{ fontSize: 17, fontWeight: 800, letterSpacing: "0.08em", color: C.accentDeep }}>THE PLAN</span>
              <span style={{ fontSize: 40, fontWeight: 800, letterSpacing: "-0.03em", color: C.ink }}>Leave Friday, 6 AM, from Maya's</span>
            </div>
            <span style={{ fontSize: 17, fontWeight: 800, letterSpacing: "0.08em", color: UI.mutedInk, marginTop: 4 }}>WHO DOES WHAT</span>
            {TASKS.map((t, i) => {
              const at = whoAt + i * 5;
              const tick = spr(f, at, { damping: 11, stiffness: 260 });
              return (
                <div key={t.who} style={{ display: "flex", alignItems: "center", gap: 16, opacity: prog(f, planAt + 2 + i * 3, 8) }}>
                  <Avatar who={t.who} size={50} />
                  <span style={{ fontSize: 28, fontWeight: 700, flex: 1, color: C.ink }}>{t.task}</span>
                  <span style={{ width: 40, height: 40, borderRadius: 12, border: `3px solid ${f >= at ? UI.green : UI.line}`, background: f >= at ? UI.green : "#fff", display: "grid", placeItems: "center" }}>
                    <Check size={24} color="#fff" strokeWidth={3.4} style={{ transform: `scale(${f >= at ? tick : 0})` }} />
                  </span>
                </div>
              );
            })}
          </div>
        )}

        {[0, 1, 2].map((i) => (
          <Sfx key={i} at={3 + i * 3} name="pop" volume={0.3} />
        ))}
        <Sfx at={endAt} name="mouse-click" volume={0.7} />
        <Sfx at={endAt + 2} name="k-minimize_004" volume={0.7} />
        <Sfx at={endAt + 8} name="k-maximize_008" volume={0.7} />
        {TASKS.map((_, i) => (
          <Sfx key={i} at={whoAt + i * 5} name="k-tick_002" volume={0.9} />
        ))}
        <Sfx at={landAt - 2} name="swoosh" volume={0.5} />
        <Sfx at={chatAt + 2} name="k-drop_002" volume={0.8} />
        <Sfx at={S.frames - 10} name="whip" volume={0.6} />
      </AbsoluteFill>
    </SceneShell>
  );
}
