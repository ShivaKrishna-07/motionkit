// "Replies you forgot. Interview mails you missed. Free trials that quietly charge you."
// Three real emails land side by side, one on each problem, each stamped with what it cost: a reply 9 days late,
// a missed interview, a trial that charged ₹649 (the card jolts on "charge"). Then all three fall into one dark
// dot that holds through the music's silent beat, ready to burst into the logo.
import { interpolate, useCurrentFrame } from "remotion";
import { AlarmClock, CalendarX, CreditCard, MessageSquareReply, type LucideIcon } from "lucide-react";
import { SHADOW, UI, type Cat } from "../theme";
import { CLAMP, IN, mix, prog, spr } from "../../../engine/motion";
import { Sfx, useScene } from "../../../engine/film";
import { Avatar, Badge, CatChip, IconTile, Shot } from "../ui";

type Card = { word: number; says: number; from: string; time: string; subject: string; snippet: string; cat: Cat; icon: LucideIcon; status: string; tone: "danger" | "warn"; label: string };
const CARDS: Card[] = [
  { word: 0, says: 2, from: "Maya Chen", time: "Nov 28", subject: "Re: Q3 proposal", snippet: "Hi! Just checking if you had a chance to look at the proposal?", cat: "Professional", icon: MessageSquareReply, status: "No reply · 9 days", tone: "warn", label: "Forgot" },
  { word: 3, says: 6, from: "Northwind Labs", time: "Dec 4", subject: "Interview invitation", snippet: "We'd love to meet you. Please pick a time by Friday.", cat: "Job", icon: CalendarX, status: "Missed · 2 days ago", tone: "danger", label: "Missed" },
  { word: 7, says: 11, from: "Streamly", time: "Today", subject: "Your free trial has ended", snippet: "Thanks for trying Streamly! Your plan is now active.", cat: "Finance", icon: CreditCard, status: "Trial ended", tone: "warn", label: "Charged" },
];
const W = 500;
const X = [180, 710, 1240];
const Y = 300;
const CENTER = { x: 960, y: 540 };

export function Pain() {
  const f = useCurrentFrame();
  const S = useScene("pain");
  const chargeAt = S.word(11);
  // Everything falls into one dot, which holds through the silent beat
  const fall = prog(f, S.frames - 22, 12, IN);
  const dotIn = spr(f, S.frames - 13, { damping: 14, stiffness: 260 });
  const shake = interpolate(f, [chargeAt, chargeAt + 14], [1, 0], CLAMP) * Math.sin((f - chargeAt) * 2.4) * 14;
  const stamp = spr(f, chargeAt, { damping: 11, stiffness: 220, mass: 0.7 });

  return (
    <Shot frames={S.frames} out={0} push={0.02}>
      {CARDS.map((c, i) => {
        const at = S.word(c.word) - 2;
        // All three wait faded and grey from the first frame; each comes into focus on its words
        const ghost = spr(f, i * 3, { damping: 20, stiffness: 160 });
        const s = spr(f, at, { damping: 16, stiffness: 170 });
        const x = X[i];
        // Into the centre and down to nothing
        const cx = mix(x + W / 2, CENTER.x, fall) - (x + W / 2);
        const cy = mix(Y + 230, CENTER.y, fall) - (Y + 230);
        const labelIn = prog(f, S.word(c.says), 12);
        return (
          <div
            key={c.from}
            style={{
              position: "absolute",
              left: x,
              top: Y,
              width: W,
              opacity: Math.min(1, ghost * 2) * mix(0.4, 1, s) * (1 - prog(f, S.frames - 16, 6)),
              filter: s < 0.98 ? `grayscale(${1 - s})` : undefined,
              transform: `translate(${cx + (i === 2 ? shake : 0)}px, ${cy + mix(60, 0, ghost) + mix(36, 0, s)}px) rotate(${mix(i === 1 ? -3 : 3, i === 1 ? 0 : i === 0 ? -1.5 : 1.5, s)}deg) scale(${mix(0.93, 1, s) * mix(1, 0.05, fall)})`,
            }}
          >
            <div style={{ fontSize: 70, fontWeight: 900, letterSpacing: "-0.045em", color: UI.ink, marginBottom: 20, opacity: labelIn, transform: `translateY(${mix(20, 0, labelIn)}px)` }}>{c.label}<span style={{ color: UI.danger }}>.</span></div>
            <div style={{ borderRadius: 26, background: UI.surface, boxShadow: SHADOW.lift, padding: 30, display: "flex", flexDirection: "column", gap: 18 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
                <Avatar name={c.from} size={56} />
                <div style={{ display: "flex", flexDirection: "column", gap: 2, flex: 1 }}>
                  <span style={{ fontSize: 25, fontWeight: 800 }}>{c.from}</span>
                  <span style={{ fontSize: 18, fontWeight: 600, color: UI.muted }}>{c.time}</span>
                </div>
                <IconTile icon={c.icon} size={50} fg={c.tone === "danger" ? UI.danger : UI.warn} bg={c.tone === "danger" ? UI.dangerSoft : UI.warnSoft} />
              </div>
              <span style={{ fontSize: 29, fontWeight: 800, letterSpacing: "-0.02em", lineHeight: 1.2 }}>{c.subject}</span>
              <span style={{ fontSize: 21, lineHeight: 1.45, color: UI.muted }}>{c.snippet}</span>
              <div style={{ display: "flex", alignItems: "center", gap: 10, paddingTop: 16, borderTop: `1px solid ${UI.lineSoft}` }}>
                <CatChip cat={c.cat} size={17} />
                <span style={{ flex: 1 }} />
                <Badge tone={c.tone} icon={AlarmClock} size={18}>
                  {c.status}
                </Badge>
              </div>
            </div>
            {i === 2 && (
              <div
                style={{
                  position: "absolute",
                  right: -30,
                  top: 300,
                  padding: "12px 24px",
                  borderRadius: 16,
                  border: `5px solid ${UI.danger}`,
                  background: "rgba(255,255,255,0.92)",
                  color: UI.danger,
                  fontSize: 44,
                  fontWeight: 900,
                  letterSpacing: "-0.02em",
                  whiteSpace: "nowrap",
                  opacity: Math.min(1, stamp * 3),
                  transform: `rotate(-9deg) scale(${mix(1.8, 1, stamp)})`,
                  boxShadow: SHADOW.soft,
                }}
              >
                ₹649 charged
              </div>
            )}
          </div>
        );
      })}

      {/* The dot */}
      <div style={{ position: "absolute", left: CENTER.x - 22, top: CENTER.y - 22, width: 44, height: 44, borderRadius: 99, background: UI.ink, transform: `scale(${dotIn})` }} />

      <Sfx at={S.word(0) - 2} name="k-drop_002" volume={0.9} />
      <Sfx at={S.word(3) - 2} name="k-drop_002" volume={0.9} rate={0.92} />
      <Sfx at={S.word(7) - 2} name="k-drop_002" volume={0.9} rate={0.85} />
      <Sfx at={chargeAt} name="glitch" volume={0.7} />
      <Sfx at={S.frames - 22} name="k-minimize_004" volume={0.9} />
      <Sfx at={S.frames - 13} name="k-click_004" volume={0.6} />
    </Shot>
  );
}
