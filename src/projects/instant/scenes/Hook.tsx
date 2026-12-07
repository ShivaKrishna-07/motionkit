// "Three hundred unread messages." The first frame is already loud: a phone's chat list with the crew's badge
// climbing and notifications piling onto it, while the count itself slams up to 312 beside it.
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { Image as ImageIcon, Mic, PhoneMissed } from "lucide-react";
import { SceneShell } from "../../../kit/SceneShell";
import { CLAMP, mix, prog, spr, Stage } from "../../../engine/motion";
import { Sfx, useScene } from "../../../engine/film";
import { C, FONT, UI } from "../theme";
import { Avatar, ChatRow, PEOPLE, Phone, type Who } from "../ui";

const NOTES: { who: Who; text: string; icon?: "mic" | "photo" | "call" }[] = [
  { who: "maya", text: "guys are we doing this??" },
  { who: "leo", text: "Voice message (4:12)", icon: "mic" },
  { who: "arjun", text: "who's driving" },
  { who: "zoe", text: "Photo", icon: "photo" },
  { who: "sofia", text: "¿Quién viene el sábado?" },
  { who: "leo", text: "Missed video call", icon: "call" },
  { who: "arjun", text: "ok so friday?" },
  { who: "maya", text: "hello???" },
];

export function Hook() {
  const f = useCurrentFrame();
  const S = useScene("hook");
  const unreadAt = S.word(2);
  const landAt = unreadAt + 6;
  const count = Math.round(interpolate(f, [0, S.word(1), landAt], [97, 188, 312], { ...CLAMP, easing: (t) => 1 - Math.pow(1 - t, 2.2) }));
  const land = spr(f, landAt, { damping: 11, stiffness: 260 });
  const counting = f < landAt;
  const shake = counting ? Math.sin(f * 2.1) * 2.2 : 0;
  const punch = counting ? 1 : 1 + 0.07 * (1 - land);
  const label = prog(f, unreadAt - 1, 12);
  // A notification every few frames, the newest in front
  const shown = Math.min(NOTES.length, 2 + Math.floor(f / 6));
  const camY = interpolate(f, [0, S.frames], [10, -10]);

  return (
    <SceneShell enter="none" leave="whipL" outFrames={9} drift={0.05}>
      <AbsoluteFill style={{ fontFamily: FONT, transform: `translateY(${camY}px)` }}>
        {/* The count */}
        <div style={{ position: "absolute", left: 140, top: 240, display: "flex", flexDirection: "column" }}>
          <span style={{ fontSize: 330, fontWeight: 900, letterSpacing: "-0.07em", lineHeight: 0.92, color: C.ink, fontVariantNumeric: "tabular-nums", transform: `translateX(${shake}px) scale(${punch})`, transformOrigin: "0% 70%" }}>{count}</span>
          <span style={{ marginTop: 8, fontSize: 74, fontWeight: 800, letterSpacing: "-0.045em", color: C.ink, opacity: label, transform: `translateY(${mix(28, 0, label)}px)`, filter: label < 0.98 ? `blur(${(1 - label) * 8}px)` : undefined }}>
            unread <span style={{ color: C.accent }}>messages</span>
          </span>
        </div>

        {/* The phone, turned toward the count */}
        <Stage ry={-12} rx={3} perspective={2400}>
          <div style={{ position: "absolute", left: 1110, top: 60 }}>
            <Phone width={470} height={960}>
              <div style={{ padding: "8px 24px 12px", fontSize: 32, fontWeight: 800, letterSpacing: "-0.03em" }}>Chats</div>
              <div style={{ display: "flex", flexDirection: "column", gap: 2, padding: "0 8px" }}>
                <ChatRow group name="Weekend Crew" preview={`${PEOPLE[NOTES[shown - 1].who].name}: ${NOTES[shown - 1].text}`} time="now" unread={count} active size={1.08} />
                <ChatRow who="maya" name="Maya" preview="call me when you're free" time="2m" unread={4} size={1.08} />
                <ChatRow who="leo" name="Leo" preview="Voice message" time="9m" unread={2} size={1.08} />
                <ChatRow who="sofia" name="Sofía" preview="¿Vienes o no?" time="1h" unread={1} size={1.08} />
                <ChatRow who="arjun" name="Arjun" preview="ok" time="3h" ticks="read" size={1.08} />
                <ChatRow who="zoe" name="Zoe" preview="Photo" time="1d" ticks="read" size={1.08} />
              </div>
            </Phone>
          </div>
        </Stage>

        {/* Notifications piling up over the phone */}
        {NOTES.slice(0, shown).map((n, i) => {
          const depth = shown - 1 - i;
          if (depth > 3) return null;
          const at = i < 2 ? -30 : (i - 1) * 6;
          const t = spr(f, at, { damping: 16, stiffness: 260 });
          const y = 660 + depth * 22;
          const scale = 1 - depth * 0.05;
          return (
            <div key={i} style={{ position: "absolute", left: 990, top: y, width: 540, display: "flex", alignItems: "center", gap: 14, padding: "15px 18px", borderRadius: 24, background: "rgba(255,255,255,0.97)", boxShadow: C.liftSoft, opacity: Math.min(1, t * 2) * (1 - depth * 0.18), transform: `translateY(${mix(-70, 0, t)}px) scale(${scale})`, transformOrigin: "50% 0%", zIndex: 10 + i }}>
              <Avatar who={n.who} size={46} />
              <div style={{ display: "flex", flexDirection: "column", gap: 2, minWidth: 0, flex: 1 }}>
                <span style={{ fontSize: 16, fontWeight: 800, color: UI.ink }}>Weekend Crew</span>
                <span style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 18, fontWeight: 500, color: UI.inkSoft, whiteSpace: "nowrap", overflow: "hidden" }}>
                  {n.icon === "mic" && <Mic size={16} />}
                  {n.icon === "photo" && <ImageIcon size={16} />}
                  {n.icon === "call" && <PhoneMissed size={16} color={UI.red} />}
                  <b style={{ fontWeight: 700 }}>{PEOPLE[n.who].name}:</b> {n.text}
                </span>
              </div>
              <span style={{ fontSize: 14, fontWeight: 600, color: UI.mutedInk }}>now</span>
            </div>
          );
        })}

        {NOTES.slice(2).map((_, i) => (
          <Sfx key={i} at={(i + 1) * 6} name={i % 2 ? "k-tick_002" : "pop"} volume={0.5} />
        ))}
        <Sfx at={landAt} name="k-drop_002" volume={0.9} />
        <Sfx at={S.frames - 10} name="whoosh" volume={0.6} />
      </AbsoluteFill>
    </SceneShell>
  );
}
