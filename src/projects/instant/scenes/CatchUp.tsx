// "Catch me up." The crew's chat pours past with 312 unread; a tap on Catch me up folds every message away, and
// three lines come out of the phone as big cards, each with a link back. A tap on one jumps the chat to the
// real message, lit up in yellow.
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { ArrowDown, ArrowUpRight, CalendarDays, Home, Plane, Sparkles } from "lucide-react";
import { SceneShell } from "../../../kit/SceneShell";
import { CLAMP, GLIDE, mix, prog, spr } from "../../../engine/motion";
import { Sfx, useScene } from "../../../engine/film";
import { C, FONT, UI } from "../theme";
import { Avatar, Bubble, ChatHeader, Finger, MessageBar, PEOPLE, Phone, type Who } from "../ui";

const P = { x: 280, y: 96, w: 430, h: 890 };

/** The chat the friend missed, oldest first; Leo's villa message is the one a summary line links back to */
const CHAT: { who: Who; text: string }[] = [
  { who: "maya", text: "ok GOA is winning" },
  { who: "arjun", text: "14th to 16th works for me" },
  { who: "zoe", text: "same!!" },
  { who: "sofia", text: "¡Sí! Me apunto" },
  { who: "leo", text: "Booked the villa! 3 nights, all paid" },
  { who: "maya", text: "LEO!! legend" },
  { who: "arjun", text: "how far is it from the airport" },
  { who: "zoe", text: "40 min I think" },
  { who: "sofia", text: "¿Alguien me recoge en el aeropuerto?" },
  { who: "maya", text: "I can drive" },
  { who: "leo", text: "bring the speaker" },
  { who: "arjun", text: "on it" },
  { who: "zoe", text: "who's doing snacks" },
  { who: "maya", text: "not me lol" },
];
const TARGET = 4;

const LINES: { icon: typeof Home; text: string; who: Who }[] = [
  { icon: CalendarDays, text: "Trip is on: Goa, 14–16 March", who: "maya" },
  { icon: Home, text: "Leo booked the villa", who: "leo" },
  { icon: Plane, text: "Sofía needs a lift from the airport", who: "sofia" },
];
const CARD = { x: 830, w: 900, top: 300, step: 190 };

export function CatchUp() {
  const f = useCurrentFrame();
  const S = useScene("catchup");
  const tapAt = S.word(3);
  const becomeAt = S.word(9);
  const linkAt = S.word(13);
  const realAt = S.word(16);
  const pan = interpolate(f, [S.word(6) - 18, S.word(6) - 2], [330, 0], { ...CLAMP, easing: GLIDE });
  // The chat: pouring in, folding into the button on the tap, back and jumped to Leo's message on the link
  const pour = interpolate(f, [0, tapAt - 6], [-980, 0], { ...CLAMP, easing: (t) => 1 - Math.pow(1 - t, 1.6) });
  const jump = prog(f, linkAt + 3, 16, GLIDE);
  const scroll = mix(pour, -330, jump);
  const restore = prog(f, linkAt, 10);
  const button = spr(f, S.word(2) - 4, { damping: 12, stiffness: 220 });
  const sheet = spr(f, tapAt + 12, { damping: 18, stiffness: 160 }) * (1 - prog(f, linkAt - 2, 10));
  const lit = prog(f, realAt - 2, 10);
  const fingerOn = interpolate(f, [S.word(2) - 2, S.word(2) + 4, tapAt + 8, tapAt + 14, linkAt - 10, linkAt - 4, linkAt + 8, linkAt + 14], [0, 1, 1, 0, 0, 1, 1, 0], CLAMP);
  const toChip = prog(f, linkAt - 10, 8, GLIDE);
  const fx = mix(P.x + P.w / 2, CARD.x + 200, toChip);
  const fy = mix(P.y + P.h - 122, CARD.top + CARD.step + 110, toChip);
  const press = Math.max(interpolate(f, [tapAt - 3, tapAt, tapAt + 4], [0, 1, 0], CLAMP), interpolate(f, [linkAt - 3, linkAt, linkAt + 4], [0, 1, 0], CLAMP));
  const ringT = f >= linkAt ? prog(f, linkAt, 16, (t) => t) : prog(f, tapAt, 16, (t) => t);
  const unread = Math.round(interpolate(f, [tapAt, tapAt + 24], [312, 0], CLAMP));
  const head = prog(f, S.word(6) - 2, 14);

  return (
    <SceneShell enter="whipL" leave="whipL" inFrames={10} outFrames={9} drift={0.03}>
      <AbsoluteFill style={{ fontFamily: FONT, transform: `translateX(${pan}px)` }}>
        <div style={{ position: "absolute", left: P.x, top: P.y }}>
          <Phone width={P.w} height={P.h}>
            <ChatHeader group name="Weekend Crew" status="Maya, Leo, Sofía, Arjun, Zoe" />
            <div style={{ position: "relative", flex: 1, overflow: "hidden", background: UI.bg }}>
              <div style={{ position: "absolute", left: 0, right: 0, bottom: scroll, display: "flex", flexDirection: "column", gap: 10, padding: "12px 14px 90px" }}>
                {CHAT.map((m, i) => {
                  const fromEnd = CHAT.length - 1 - i;
                  const folded = prog(f, tapAt + 2 + fromEnd * 1.2, 9) * (1 - restore);
                  const hl = i === TARGET ? lit : 0;
                  return (
                    <div key={i} style={{ display: "flex", flexDirection: "column", transform: `scaleY(${1 - folded}) translateY(${folded * 40}px)`, opacity: 1 - folded, transformOrigin: "50% 100%" }}>
                      <div style={{ alignSelf: "flex-start", display: "flex", gap: 8, alignItems: "flex-end", padding: hl ? 6 : 0, margin: hl ? -6 : 0, borderRadius: 22, background: `rgba(253,224,71,${0.75 * hl})`, boxShadow: hl ? `0 0 0 ${3 * hl}px rgba(234,179,8,0.5)` : undefined }}>
                        <Avatar who={m.who} size={30} />
                        <Bubble from={PEOPLE[m.who].name} size={17}>{m.text}</Bubble>
                      </div>
                    </div>
                  );
                })}
              </div>
              {/* The unread pill and the Catch me up button */}
              <div style={{ position: "absolute", left: 0, right: 0, top: 12, display: "flex", justifyContent: "center", opacity: prog(f, S.word(0), 8) * (1 - prog(f, tapAt + 20, 6)) }}>
                <span style={{ display: "flex", alignItems: "center", gap: 6, padding: "8px 16px", borderRadius: 99, background: UI.ink, color: "#fff", fontSize: 16, fontWeight: 800, fontVariantNumeric: "tabular-nums" }}>
                  <ArrowDown size={16} strokeWidth={3} /> {unread} unread
                </span>
              </div>
              <div style={{ position: "absolute", left: 0, right: 0, bottom: 18, display: "flex", justifyContent: "center", opacity: Math.min(1, button * 2) * (1 - prog(f, tapAt + 10, 6)) }}>
                <span style={{ display: "flex", alignItems: "center", gap: 9, padding: "14px 24px", borderRadius: 99, background: C.accent, color: "#fff", fontSize: 20, fontWeight: 800, boxShadow: `0 14px 30px rgba(63,91,255,0.4), 0 0 0 ${6 * Math.abs(Math.sin(f / 7))}px rgba(63,91,255,0.15)`, transform: `scale(${button * (1 - 0.08 * press)})` }}>
                  <Sparkles size={20} /> Catch me up
                </span>
              </div>
              {/* The summary sheet the cards come out of */}
              <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: 300, borderRadius: "28px 28px 0 0", background: "#fff", boxShadow: "0 -20px 50px rgba(23,23,30,0.12)", transform: `translateY(${(1 - sheet) * 320}px)`, padding: "14px 22px", display: "flex", flexDirection: "column", gap: 12 }}>
                <span style={{ alignSelf: "center", width: 44, height: 5, borderRadius: 9, background: UI.line }} />
                <span style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 21, fontWeight: 800 }}><Sparkles size={20} color={C.accent} /> Catch me up</span>
                <span style={{ fontSize: 15, fontWeight: 600, color: UI.mutedInk }}>312 messages · 3 lines</span>
                {LINES.map((l, i) => {
                  const ready = prog(f, becomeAt + i * 5, 8);
                  return (
                    <div key={i} style={{ position: "relative", height: 34, borderRadius: 10, background: UI.muted, overflow: "hidden" }}>
                      <div style={{ position: "absolute", inset: 0, background: `linear-gradient(90deg, transparent ${(f * 4) % 200 - 60}%, rgba(255,255,255,0.9) ${(f * 4) % 200 - 30}%, transparent ${(f * 4) % 200}%)`, opacity: 1 - ready }} />
                      <span style={{ position: "absolute", left: 12, top: 7, fontSize: 15, fontWeight: 700, opacity: ready, whiteSpace: "nowrap" }}>{l.text}</span>
                    </div>
                  );
                })}
              </div>
            </div>
            <MessageBar />
          </Phone>
        </div>

        {/* The three lines, big */}
        <div style={{ position: "absolute", left: CARD.x, top: CARD.top - 110, display: "flex", alignItems: "center", gap: 18, opacity: head, transform: `translateY(${mix(24, 0, head)}px)` }}>
          <span style={{ fontSize: 64, fontWeight: 800, letterSpacing: "-0.045em", color: C.ink, fontVariantNumeric: "tabular-nums" }}>{Math.round(interpolate(f, [S.word(6), becomeAt + 14], [312, 3], { ...CLAMP, easing: GLIDE }))}</span>
          <span style={{ fontSize: 44, fontWeight: 700, letterSpacing: "-0.03em", color: C.soft }}>{f < becomeAt + 14 ? "messages" : "lines"}</span>
          <span style={{ marginLeft: 8 }}><Sparkles size={40} color={C.accent} /></span>
        </div>
        {LINES.map((l, i) => {
          const t = spr(f, becomeAt + i * 6, { damping: 16, stiffness: 170 });
          const ox = P.x + P.w / 2 - CARD.x - CARD.w / 2;
          const oy = P.y + P.h - 220 - (CARD.top + i * CARD.step);
          const pressed = i === 1 ? interpolate(f, [linkAt - 3, linkAt, linkAt + 5], [0, 1, 0], CLAMP) : 0;
          const Icon = l.icon;
          return (
            <div key={i} style={{ position: "absolute", left: CARD.x, top: CARD.top + i * CARD.step, width: CARD.w, padding: "24px 30px", borderRadius: 30, background: "#fff", boxShadow: C.lift, display: "flex", gap: 24, alignItems: "flex-start", opacity: Math.min(1, t * 2.5), transform: `translate(${mix(ox, 0, t)}px, ${mix(oy, 0, t)}px) scale(${mix(0.3, 1, t)})`, transformOrigin: "50% 50%" }}>
              <span style={{ width: 64, height: 64, borderRadius: 20, background: C.accentSoft, display: "grid", placeItems: "center", flexShrink: 0 }}>
                <Icon size={32} color={C.accentDeep} strokeWidth={2.3} />
              </span>
              <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
                <span style={{ fontSize: 40, fontWeight: 800, letterSpacing: "-0.03em", color: C.ink }}>{l.text}</span>
                <span style={{ alignSelf: "flex-start", display: "flex", alignItems: "center", gap: 10, padding: "6px 16px 6px 6px", borderRadius: 99, background: i === 1 && f >= linkAt ? C.accent : UI.muted, color: i === 1 && f >= linkAt ? "#fff" : UI.inkSoft, fontSize: 19, fontWeight: 700, transform: `scale(${1 - 0.06 * pressed})` }}>
                  <Avatar who={l.who} size={30} /> Jump to message <ArrowUpRight size={18} strokeWidth={2.6} />
                </span>
              </div>
            </div>
          );
        })}
        {/* The link from the line back to the real message */}
        <svg width={1920} height={1080} style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
          <path d={`M ${CARD.x - 4} ${CARD.top + CARD.step + 110} C ${CARD.x - 90} ${CARD.top + CARD.step + 112}, ${P.x + P.w + 40} 420, ${P.x + P.w - 70} 420`} stroke={C.accent} strokeWidth={4} fill="none" strokeLinecap="round" strokeDasharray="600" strokeDashoffset={600 * (1 - prog(f, linkAt + 2, 16))} opacity={1 - prog(f, S.frames - 14, 8)} />
        </svg>

        <Finger x={fx} y={fy} press={press} ring={ringT} opacity={fingerOn} />

        {[0, 3, 6, 9, 12, 15, 18, 21, 24].map((d, i) => (
          <Sfx key={i} at={d + 2} name={i % 2 ? "k-tick_002" : "tick"} volume={0.5} />
        ))}
        <Sfx at={S.word(2) - 4} name="pop" volume={0.6} />
        <Sfx at={tapAt} name="mouse-click" volume={0.7} />
        <Sfx at={tapAt + 2} name="shimmer" volume={0.5} />
        <Sfx at={S.word(6) - 18} name="swoosh" volume={0.45} />
        {LINES.map((_, i) => (
          <Sfx key={i} at={becomeAt + i * 6} name="k-drop_002" volume={0.8} />
        ))}
        <Sfx at={linkAt} name="mouse-click" volume={0.7} />
        <Sfx at={linkAt + 3} name="whoosh" volume={0.5} />
        <Sfx at={realAt - 2} name="k-confirmation_002" volume={0.6} />
        <Sfx at={S.frames - 10} name="whip" volume={0.6} />
      </AbsoluteFill>
    </SceneShell>
  );
}
