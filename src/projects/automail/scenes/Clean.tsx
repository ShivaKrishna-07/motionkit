// "One swipe clears out the newsletters you never read."
// Eight newsletters, each opened 0 times. The pointer drags the slider on "swipe", the tiles fly off the
// screen column by column, and in their place: how many emails a month that saves.
import { useCurrentFrame } from "remotion";
import { ArrowRight, Check, MailX } from "lucide-react";
import { CAT, SHADOW, UI } from "../theme";
import { count, GLIDE, IN, mix, prog, spr } from "../../../engine/motion";
import { Sfx, useScene } from "../../../engine/film";
import { Cursor } from "../../../kit/devices";
import { Avatar, Shot, Word } from "../ui";

const NEWS = [
  { name: "Daily Brew", sent: 48 },
  { name: "Growth Weekly", sent: 12 },
  { name: "Deal Alerts", sent: 60 },
  { name: "Tech Digest", sent: 30 },
  { name: "Design Notes", sent: 8 },
  { name: "Market Pulse", sent: 22 },
  { name: "Weekend Reads", sent: 9 },
  { name: "Promo Club", sent: 41 },
];
const TILE = { w: 370, h: 200, gap: 26, x: 181, y: 150 };
const SLIDER = { x: 510, y: 740, w: 900, h: 116 };
const KNOB = 92;

export function Clean() {
  const f = useCurrentFrame();
  const S = useScene("clean");
  const swipeAt = S.word(1) - 2;
  const swipeEnd = swipeAt + 14;
  const drag = prog(f, swipeAt, 14, GLIDE);
  const cleared = prog(f, swipeEnd, 8);
  const result = spr(f, S.word(5) - 4, { damping: 15, stiffness: 170 });
  const knobX = SLIDER.x + 12 + drag * (SLIDER.w - KNOB - 24);
  // The pointer comes in, grabs the knob, drags it, lets go
  const grab = prog(f, 2, swipeAt - 4, GLIDE);
  const cx = drag > 0 ? knobX + KNOB / 2 : mix(1500, SLIDER.x + 12 + KNOB / 2, grab);
  const cy = mix(1050, SLIDER.y + SLIDER.h / 2, grab);

  return (
    <Shot frames={S.frames} push={0.02}>
      {NEWS.map((n, i) => {
        const col = i % 4;
        const row = Math.floor(i / 4);
        const s = spr(f, i * 1.5, { damping: 18, stiffness: 170 });
        // Off to the right, the rightmost column first
        const go = prog(f, swipeAt + 4 + (3 - col) * 3 + row * 2, 14, IN);
        return (
          <div key={n.name} style={{ position: "absolute", left: TILE.x + col * (TILE.w + TILE.gap), top: TILE.y + row * (TILE.h + TILE.gap), width: TILE.w, height: TILE.h, borderRadius: 26, background: UI.surface, boxShadow: SHADOW.soft, padding: 26, display: "flex", flexDirection: "column", justifyContent: "space-between", opacity: Math.min(1, s * 2) * (1 - go), transform: `translate(${go * 1300}px, ${mix(40, 0, s) - go * 60}px) rotate(${go * 14}deg) scale(${mix(0.9, 1, s)})`, filter: go > 0.02 ? `blur(${go * 10}px)` : undefined }}>
            <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
              <Avatar name={n.name} size={52} color={CAT.Newsletter.solid} />
              <div style={{ display: "flex", flexDirection: "column" }}>
                <span style={{ fontSize: 25, fontWeight: 800 }}>{n.name}</span>
                <span style={{ fontSize: 17, color: UI.muted }}>Newsletter</span>
              </div>
            </div>
            <span style={{ fontSize: 22, fontWeight: 600, color: UI.muted }}>
              Opened <b style={{ color: UI.danger, fontSize: 30 }}>0</b> of {n.sent}
            </span>
          </div>
        );
      })}

      {/* What it saves, where the newsletters were */}
      <div style={{ position: "absolute", left: 0, right: 0, top: 290, display: "flex", flexDirection: "column", alignItems: "center", gap: 16, opacity: Math.min(1, result * 2), transform: `scale(${mix(0.85, 1, result)})` }}>
        <span style={{ fontSize: 150, fontWeight: 900, letterSpacing: "-0.055em", lineHeight: 1, fontVariantNumeric: "tabular-nums" }}>
          <span style={{ color: UI.primary }}>−{Math.round(count(f, S.word(5) - 4, 22, 1284)).toLocaleString("en-US")}</span> emails
        </span>
        <div style={{ display: "flex", gap: 14, fontSize: 46, fontWeight: 700, letterSpacing: "-0.03em", color: UI.muted }}>
          <Word f={f} at={S.word(5)}>every</Word>
          <Word f={f} at={S.word(5) + 3}>month,</Word>
          <Word f={f} at={S.word(7)}>never</Word>
          <Word f={f} at={S.word(8)}>read.</Word>
        </div>
      </div>

      {/* The slider */}
      <div style={{ position: "absolute", left: SLIDER.x, top: SLIDER.y, width: SLIDER.w, height: SLIDER.h, borderRadius: 999, background: cleared > 0.5 ? UI.successSoft : UI.surface, boxShadow: SHADOW.lift, overflow: "hidden", opacity: prog(f, 4, 12) }}>
        <div style={{ position: "absolute", left: 0, top: 0, bottom: 0, width: knobX - SLIDER.x + KNOB + 12, background: cleared > 0.5 ? UI.successSoft : UI.primarySoft }} />
        <span style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", gap: 14, paddingLeft: 60, fontSize: 32, fontWeight: 800, color: cleared > 0.5 ? UI.success : UI.ink2, opacity: cleared > 0.5 ? 1 : 1 - drag * 0.7 }}>
          {cleared > 0.5 ? (
            <>
              <Check size={34} strokeWidth={3} /> 8 newsletters cleared
            </>
          ) : (
            <>
              <MailX size={32} strokeWidth={2.4} /> Swipe to clear 8 newsletters
            </>
          )}
        </span>
        <span style={{ position: "absolute", left: knobX - SLIDER.x, top: (SLIDER.h - KNOB) / 2, width: KNOB, height: KNOB, borderRadius: 99, background: cleared > 0.5 ? UI.success : UI.ink, display: "grid", placeItems: "center", boxShadow: "0 8px 20px rgba(15,23,42,0.25)" }}>
          {cleared > 0.5 ? <Check size={40} color="#fff" strokeWidth={3.2} /> : <ArrowRight size={40} color="#fff" strokeWidth={2.8} />}
        </span>
      </div>

      <Cursor x={cx} y={cy} press={drag > 0 && drag < 1 ? 1 : 0} opacity={prog(f, 2, 8) * (1 - prog(f, swipeEnd + 6, 8))} />

      <Sfx at={swipeAt - 2} name="k-click_002" volume={0.8} />
      <Sfx at={swipeAt} name="k-scroll_003" volume={0.8} />
      {[0, 1, 2, 3].map((k) => (
        <Sfx key={k} at={swipeAt + 2 + k * 3} name={k % 2 ? "swoosh" : "whoosh"} volume={0.55} rate={1 + k * 0.06} />
      ))}
      <Sfx at={swipeEnd} name="k-confirmation_004" volume={0.9} />
      <Sfx at={S.word(5) - 4} name="k-drop_003" volume={0.8} />
      <Sfx at={S.frames - 10} name="whoosh" volume={0.45} />
    </Shot>
  );
}
