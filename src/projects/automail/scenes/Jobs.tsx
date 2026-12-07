// "Job hunting? Every application lands on one board. Applied, interview, offer."
// A three-column board. Each application email lands in Applied as a card; on "interview" Northwind moves to
// Interview with its time, and on "offer" Orbit Studio moves to Offer with a burst.
import { useCurrentFrame } from "remotion";
import { CalendarClock, Mail, PartyPopper } from "lucide-react";
import { CAT, SHADOW, UI } from "../theme";
import { GLIDE, mix, prog, spr } from "../../../engine/motion";
import { Sfx, useScene } from "../../../engine/film";
import { arc, Badge, Shot, Word } from "../ui";

const COLS = [
  { name: "Applied", color: CAT.Job.solid },
  { name: "Interview", color: UI.primary },
  { name: "Offer", color: "#22c55e" },
];
const BOARD = { x: 150, y: 236, w: 1620, h: 770 };
const COL_W = 520;
const COL_GAP = (BOARD.w - 3 * COL_W) / 2;
const CARD_H = 150;
const SLOT = CARD_H + 16;
const JOBS = [
  { company: "Bluepeak", role: "UX Designer", color: "#0ea5e9" },
  { company: "Northwind Labs", role: "Product Designer", color: "#1a73e8" },
  { company: "Orbit Studio", role: "Visual Designer", color: "#f97316" },
  { company: "Lumen Health", role: "Design Lead", color: "#16a34a" },
];

const slotXY = (col: number, slot: number) => ({ x: BOARD.x + col * (COL_W + COL_GAP) + 20, y: BOARD.y + 84 + slot * SLOT });

export function Jobs() {
  const f = useCurrentFrame();
  const S = useScene("jobs");
  const landAt = (k: number) => S.word(3) - 4 + k * 8;
  const appliedAt = S.word(8);
  const interviewAt = S.word(9);
  const offerAt = S.word(10);
  const board = spr(f, 0, { damping: 19, stiffness: 140 });
  const toInterview = prog(f, interviewAt - 2, 16, GLIDE);
  const toOffer = prog(f, offerAt - 2, 16, GLIDE);

  // Where each card sits, as (column, slot) before and after each move
  const place = (k: number) => {
    if (k === 1) return mixPos(slotXY(0, 1), slotXY(1, 0), toInterview);
    if (k === 2) return mixPos(slotXY(0, 2), slotXY(2, 0), toOffer);
    if (k === 3) return mixPos(mixPos(slotXY(0, 3), slotXY(0, 2), toInterview), slotXY(0, 1), toOffer);
    return slotXY(0, 0);
  };
  const counts = [4 - (toInterview > 0.5 ? 1 : 0) - (toOffer > 0.5 ? 1 : 0), toInterview > 0.5 ? 1 : 0, toOffer > 0.5 ? 1 : 0];

  return (
    <Shot frames={S.frames}>
      <div style={{ position: "absolute", left: BOARD.x, top: 64, display: "flex", alignItems: "baseline", gap: 28, fontSize: 92, fontWeight: 900, letterSpacing: "-0.05em" }}>
        <Word f={f} at={S.word(0)}>Job</Word>
        <Word f={f} at={S.word(1)} color={CAT.Job.fg}>hunting?</Word>
        <span style={{ fontSize: 40, fontWeight: 700, letterSpacing: "-0.02em", color: UI.muted, marginLeft: 20, display: "flex", gap: 12 }}>
          <Word f={f} at={S.word(6)}>One</Word>
          <Word f={f} at={S.word(7)}>board.</Word>
        </span>
      </div>

      {/* The board */}
      {COLS.map((c, i) => {
        const s = spr(f, 2 + i * 4, { damping: 18, stiffness: 150 });
        const lit = i === 0 ? Math.max(0, 1 - Math.abs(f - appliedAt - 6) / 10) : i === 1 ? Math.max(0, 1 - Math.abs(f - interviewAt - 10) / 12) : Math.max(0, 1 - Math.abs(f - offerAt - 10) / 14);
        return (
          <div key={c.name} style={{ position: "absolute", left: BOARD.x + i * (COL_W + COL_GAP), top: BOARD.y, width: COL_W, height: BOARD.h, borderRadius: 30, background: UI.surface, boxShadow: lit > 0 ? `${SHADOW.card}, 0 0 0 ${3 * lit}px ${c.color}` : SHADOW.card, opacity: Math.min(1, s * 2) * board, transform: `translateY(${mix(60, 0, s)}px)` }}>
            <div style={{ display: "flex", alignItems: "center", gap: 14, padding: "26px 28px", transform: `scale(${1 + 0.06 * lit})`, transformOrigin: "0% 50%" }}>
              <span style={{ width: 16, height: 16, borderRadius: 99, background: c.color }} />
              <span style={{ fontSize: 30, fontWeight: 800, letterSpacing: "-0.02em" }}>{c.name}</span>
              <span style={{ padding: "2px 14px", borderRadius: 99, background: UI.sunken, fontSize: 22, fontWeight: 800, fontVariantNumeric: "tabular-nums" }}>{f < landAt(0) ? 0 : i === 0 ? Math.min(counts[0], JOBS.filter((_, k) => f >= landAt(k) + 14).length) : counts[i]}</span>
            </div>
            {/* An empty slot until the first card arrives */}
            <div style={{ position: "absolute", left: 20, right: 20, top: 84, height: CARD_H, borderRadius: 22, border: `2.5px dashed ${UI.line}`, display: "grid", placeItems: "center", fontSize: 22, fontWeight: 600, color: UI.faint, opacity: 1 - prog(f, i === 0 ? landAt(0) + 8 : i === 1 ? interviewAt : offerAt, 6) }}>
              {["Waiting for applications", "No interviews yet", "No offers yet"][i]}
            </div>
          </div>
        );
      })}

      {/* The cards */}
      {JOBS.map((j, k) => {
        const land = prog(f, landAt(k), 16, (u) => u * u * (3 - 2 * u));
        if (land <= 0) return null;
        const to = place(k);
        const p = land < 1 ? arc({ x: 1500, y: -140 }, to, land, 60) : to;
        const moving = k === 1 ? toInterview : k === 2 ? toOffer : 0;
        const lift = Math.sin(Math.PI * moving);
        const isInterview = k === 1 && toInterview > 0.6;
        const isOffer = k === 2 && toOffer > 0.6;
        return (
          <div key={j.company} style={{ position: "absolute", left: p.x, top: p.y - lift * 30, width: COL_W - 40, height: CARD_H, borderRadius: 22, background: UI.surface, boxShadow: lift > 0.05 ? "0 30px 60px rgba(15,23,42,0.18)" : SHADOW.card, padding: "22px 24px", display: "flex", flexDirection: "column", justifyContent: "space-between", transform: `rotate(${mix(-10, 0, land) + lift * 2}deg) scale(${mix(0.7, 1, land) * (1 + lift * 0.05)})`, opacity: Math.min(1, land * 3), zIndex: lift > 0.05 ? 5 : 1 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
              <span style={{ width: 56, height: 56, borderRadius: 16, background: j.color, color: "#fff", display: "grid", placeItems: "center", fontSize: 28, fontWeight: 900 }}>{j.company[0]}</span>
              <div style={{ display: "flex", flexDirection: "column" }}>
                <span style={{ fontSize: 26, fontWeight: 800, letterSpacing: "-0.02em" }}>{j.role}</span>
                <span style={{ fontSize: 20, color: UI.muted }}>{j.company}</span>
              </div>
            </div>
            <div style={{ display: "flex", gap: 10 }}>
              {isOffer ? (
                <Badge tone="success" icon={PartyPopper} size={20}>
                  Offer received
                </Badge>
              ) : isInterview ? (
                <Badge tone="primary" icon={CalendarClock} size={20}>
                  Thu, 11:00 AM
                </Badge>
              ) : (
                <Badge icon={Mail} size={19}>
                  Applied Dec {2 + k}
                </Badge>
              )}
            </div>
          </div>
        );
      })}

      {/* A burst for the offer */}
      {Array.from({ length: 14 }, (_, i) => {
        const t = prog(f, offerAt + 10, 22);
        if (t <= 0 || t >= 1) return null;
        const o = slotXY(2, 0);
        const a = (i / 14) * Math.PI * 2;
        const r = mix(40, 230, t);
        return <span key={i} style={{ position: "absolute", left: o.x + (COL_W - 40) / 2 + Math.cos(a) * r * 1.3, top: o.y + CARD_H / 2 + Math.sin(a) * r, width: 14, height: 14, borderRadius: i % 2 ? 99 : 3, background: ["#22c55e", UI.primary, "#f97316", "#eab308"][i % 4], opacity: 1 - t, transform: `rotate(${t * 300}deg) scale(${1 - t * 0.5})`, zIndex: 6 }} />;
      })}

      <Sfx at={2} name="swoosh" volume={0.45} />
      <Sfx at={S.word(1)} name="pop" volume={0.5} />
      {JOBS.map((j, k) => (
        <Sfx key={j.company} at={landAt(k) + 14} name="k-drop_002" volume={0.75} rate={1 + k * 0.05} />
      ))}
      <Sfx at={appliedAt} name="k-tick_002" volume={0.8} />
      <Sfx at={interviewAt - 2} name="swoosh" volume={0.5} />
      <Sfx at={interviewAt + 12} name="k-select_003" volume={0.8} />
      <Sfx at={offerAt - 2} name="swoosh" volume={0.5} />
      <Sfx at={offerAt + 10} name="k-confirmation_004" volume={0.9} />
      <Sfx at={offerAt + 11} name="shimmer" volume={0.5} />
      <Sfx at={S.frames - 10} name="whoosh" volume={0.45} />
    </Shot>
  );
}

const mixPos = (a: { x: number; y: number }, b: { x: number; y: number }, t: number) => ({ x: mix(a.x, b.x, t), y: mix(a.y, b.y, t) });
