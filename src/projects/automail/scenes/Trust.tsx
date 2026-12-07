// "And nothing is sent or deleted without you. Every step is shown, and you can undo it."
// On the left the promise, with two counters that land on 0 on "without you". On the right the Activity log:
// a reply waiting for your OK, then every step Auto Mail took, each with its Undo. On "undo" the pointer
// clicks one and the emails come back.
import { useCurrentFrame } from "remotion";
import { Archive, Check, PenLine, RotateCcw, ShieldCheck, Tags, Trash2, Send, type LucideIcon } from "lucide-react";
import { SHADOW, UI } from "../theme";
import { mix, prog, spr } from "../../../engine/motion";
import { Sfx, useScene } from "../../../engine/film";
import { ClickRing, Cursor, cursorAt } from "../../../kit/devices";
import { Avatar, Button, IconTile, MicroLabel, Shot, Word } from "../ui";

const LOG: { icon: LucideIcon; text: string; time: string; action: string }[] = [
  { icon: Tags, text: "Sorted 214 new emails", time: "9:02 AM", action: "Undo" },
  { icon: Archive, text: "Moved 37 newsletters", time: "9:03 AM", action: "Undo" },
  { icon: Archive, text: "Archived 12 old alerts", time: "9:05 AM", action: "Undo" },
];
const CARD = { x: 990, y: 150, w: 780 };
const HEAD = ["Nothing", "is", "sent", "or", "deleted", "without", "you."];

export function Trust() {
  const f = useCurrentFrame();
  const S = useScene("trust");
  const withoutAt = S.word(6);
  const stepAt = S.word(8);
  const undoAt = S.word(15);
  const card = spr(f, 0, { damping: 18, stiffness: 140 });
  const restored = prog(f, undoAt + 2, 10);
  const rowY = (i: number) => CARD.y + 325 + i * 112;
  const c = cursorAt(f, [
    { at: 0, x: 1650, y: 1100 },
    { at: undoAt - 22, x: 1650, y: 1100 },
    { at: undoAt, x: CARD.x + CARD.w - 120, y: rowY(2) + 47, click: true },
    { at: undoAt + 30, x: CARD.x + CARD.w - 40, y: 1120 },
  ]);

  return (
    <Shot frames={S.frames}>
      <div style={{ position: "absolute", left: 150, top: 170, width: 760, display: "flex", flexDirection: "column", gap: 34 }}>
        <div style={{ ...rise(f, 2) }}>
          <IconTile icon={ShieldCheck} size={96} fg={UI.success} bg={UI.successSoft} radius={28} />
        </div>
        <div style={{ display: "flex", flexWrap: "wrap", columnGap: 24, fontSize: 88, fontWeight: 900, letterSpacing: "-0.05em", lineHeight: 1.06 }}>
          {HEAD.map((w, i) => (
            <Word key={w} f={f} at={S.word(i + 1)} color={i >= 5 ? UI.success : undefined}>
              {w}
            </Word>
          ))}
        </div>
        <div style={{ display: "flex", gap: 18, marginTop: 10 }}>
          {[
            { icon: Send, label: "Sent without you" },
            { icon: Trash2, label: "Deleted without you" },
          ].map((s, i) => {
            const at = withoutAt + i * 6;
            const k = spr(f, at, { damping: 12, stiffness: 240 });
            return (
              <div key={s.label} style={{ display: "flex", alignItems: "center", gap: 16, padding: "18px 24px", borderRadius: 22, background: UI.surface, boxShadow: SHADOW.card, opacity: Math.min(1, k * 2), transform: `translateY(${mix(30, 0, k)}px)` }}>
                <s.icon size={26} color={UI.muted} />
                <span style={{ fontSize: 22, fontWeight: 700, color: UI.muted }}>{s.label}</span>
                <span style={{ fontSize: 48, fontWeight: 900, color: UI.success, transform: `scale(${mix(1.8, 1, k)})` }}>0</span>
              </div>
            );
          })}
        </div>
      </div>

      {/* The Activity log */}
      <div style={{ position: "absolute", left: CARD.x, top: CARD.y, width: CARD.w, borderRadius: 32, background: UI.surface, boxShadow: SHADOW.lift, padding: "36px 36px 30px", display: "flex", flexDirection: "column", gap: 18, opacity: Math.min(1, card * 2), transform: `translateY(${mix(80, 0, card)}px) scale(${mix(0.95, 1, card)})` }}>
        <div style={{ display: "flex", alignItems: "baseline", gap: 14 }}>
          <span style={{ fontSize: 38, fontWeight: 800, letterSpacing: "-0.03em" }}>Activity</span>
          <span style={{ fontSize: 22, color: UI.muted }}>Today</span>
        </div>
        {/* A reply that waits for you */}
        <div style={{ borderRadius: 22, border: `2px solid ${UI.primary}`, background: UI.primarySoft, padding: "22px 24px", display: "flex", flexDirection: "column", gap: 14, ...rise(f, 8) }}>
          <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
            <Avatar name="Maya Chen" size={46} />
            <div style={{ display: "flex", flexDirection: "column", flex: 1 }}>
              <span style={{ fontSize: 24, fontWeight: 800 }}>Reply to Maya is ready</span>
              <span style={{ fontSize: 18, color: UI.primaryInk, fontWeight: 600 }}>Waiting for your OK</span>
            </div>
            <PenLine size={26} color={UI.primary} />
          </div>
          <div style={{ display: "flex", gap: 12 }}>
            <Button icon={Check} size={21}>
              Approve & send
            </Button>
            <Button tone="outline" size={21}>
              Edit
            </Button>
          </div>
        </div>
        <MicroLabel size={17} style={{ marginTop: 8, ...rise(f, stepAt - 4) }}>
          Every step
        </MicroLabel>
        {LOG.map((l, i) => {
          const at = stepAt + i * 6;
          const back = i === 2 ? restored : 0;
          return (
            <div key={l.text} style={{ height: 94, display: "flex", alignItems: "center", gap: 18, padding: "0 20px", borderRadius: 20, background: back > 0 ? `rgba(230,244,234,${back})` : UI.sunken, ...rise(f, at) }}>
              <IconTile icon={back > 0.5 ? RotateCcw : l.icon} size={52} fg={back > 0.5 ? UI.success : UI.ink2} bg={back > 0.5 ? "#ffffff" : UI.surface} radius={14} />
              <div style={{ display: "flex", flexDirection: "column", flex: 1 }}>
                <span style={{ fontSize: 25, fontWeight: 800, color: back > 0.5 ? UI.success : UI.ink }}>{back > 0.5 ? "12 alerts restored" : l.text}</span>
                <span style={{ fontSize: 18, color: UI.muted }}>{back > 0.5 ? "Just now" : l.time}</span>
              </div>
              {back > 0.5 ? (
                <Check size={30} color={UI.success} strokeWidth={3} />
              ) : (
                <Button tone="outline" icon={RotateCcw} size={20} style={{ transform: `scale(${i === 2 ? 1 - 0.08 * c.press : 1})` }}>
                  {l.action}
                </Button>
              )}
            </div>
          );
        })}
      </div>

      <Cursor x={c.x} y={c.y} press={c.press} opacity={prog(f, undoAt - 22, 8) * (1 - prog(f, undoAt + 22, 8))} />
      <ClickRing x={c.x + 6} y={c.y + 4} t={c.ring} />

      <Sfx at={2} name="swoosh" volume={0.45} />
      <Sfx at={8} name="pop" volume={0.5} />
      <Sfx at={withoutAt} name="k-drop_003" volume={0.8} />
      <Sfx at={withoutAt + 6} name="k-drop_003" volume={0.7} rate={1.1} />
      {LOG.map((l, i) => (
        <Sfx key={l.text} at={stepAt + i * 6} name="k-tick_002" volume={0.7} rate={1 + i * 0.05} />
      ))}
      <Sfx at={undoAt} name="mouse-click" volume={1} />
      <Sfx at={undoAt + 2} name="k-toggle_002" volume={0.8} />
      <Sfx at={undoAt + 8} name="k-confirmation_002" volume={0.6} />
      <Sfx at={S.frames - 10} name="whoosh" volume={0.45} />
    </Shot>
  );
}

const rise = (f: number, at: number) => {
  const t = prog(f, at, 13);
  return { opacity: t, transform: `translateY(${mix(26, 0, t)}px)` };
};
