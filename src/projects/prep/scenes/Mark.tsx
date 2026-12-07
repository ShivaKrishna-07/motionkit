// Mark: an answer written by hand on ruled paper, snapped as a photo, then marked the way an examiner would. Red
// ticks land beside the points that earn marks, "6/10" is stamped on "examiner", and on "missing" the red pen asks
// for the diagram while Prep's card marks the two points that would have earned the rest.
import { useCurrentFrame } from "remotion";
import { Check, X } from "lucide-react";
import { GLIDE, IN, mix, prog, spr } from "../../../engine/motion";
import { Sfx, useScene } from "../../../engine/film";
import { P } from "../theme";
import { Card, Mark as Logo, Marker, Shot, at, sweep } from "../ui";

const LINES = [
  "Q6 (a)  Banker's Algorithm",
  "It is a deadlock avoidance algorithm.",
  "Before giving resources, it checks that",
  "the system stays in a safe state.",
  "Need = Max − Allocation",
  "If Need ≤ Available, the process runs,",
  "then it frees its resources.",
];
const CHARS = LINES.reduce((n, l) => n + l.length, 0);
/** The lines that earn a tick, and where on the page the tick goes */
const TICKED = [1, 3, 4];
const ROWS: [string, boolean][] = [
  ["Definition", true],
  ["Safe state", true],
  ["Need = Max − Allocation", true],
  ["Diagram", false],
  ["Worked example", false],
];
const PAGE = { w: 880, h: 900 };
const BAND = 60;
const TOP = 74;

/** A tick drawn by a red pen: its stroke draws as k goes 0→1 */
const Tick = ({ k, size = 64 }: { k: number; size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 64 64" style={{ overflow: "visible" }}>
    <path d="M8 34 L25 50 L58 10" fill="none" stroke={P.red} strokeWidth={7} strokeLinecap="round" strokeLinejoin="round" strokeDasharray={90} strokeDashoffset={90 * (1 - k)} />
  </svg>
);

export function Mark() {
  const f = useCurrentFrame();
  const S = useScene("mark");
  const write = S.word(0) - 12;
  const snap = S.word(6);
  const prep = S.word(9);
  const marks = S.word(10);
  const examiner = S.word(14);
  const missing = S.word(18);

  // The hand writes the whole answer by "snap"
  const shown = Math.floor(prog(f, write, snap - 8 - write, (t) => t) * CHARS);
  let left = shown;
  const finder = prog(f, snap - 12, 10) * (1 - prog(f, snap + 4, 8, IN));
  const flash = f >= snap && f < snap + 10 ? 1 - (f - snap) / 10 : 0;
  const photo = spr(f, snap + 2, { damping: 18, stiffness: 120 });
  const card = spr(f, prep - 4, { damping: 18, stiffness: 140 });
  const stamp = spr(f, examiner - 1, { damping: 11, stiffness: 240 });
  const note = prog(f, missing - 4, 12, GLIDE);

  return (
    <Shot frames={S.frames} enter="whipL" exit="whipUp" push={0.03}>
      {/* The page, then the photo of it */}
      <div style={{ ...at(mix(520, 150, photo), mix(90, 110, photo)), width: PAGE.w, height: PAGE.h, transform: `rotate(${mix(-1.2, -3, photo)}deg) scale(${mix(1, 0.9, photo)})`, transformOrigin: "50% 50%" }}>
        <div style={{ position: "absolute", inset: 0, background: "#FFFEFA", borderRadius: 6, boxShadow: photo > 0.05 ? `0 ${40 * photo}px ${80 * photo}px rgba(0,0,0,${0.2 * photo}), 0 0 0 ${14 * photo}px #fff` : "0 14px 34px rgba(0,0,0,0.12)" }} />
        {Array.from({ length: 13 }, (_, k) => (
          <div key={k} style={{ position: "absolute", left: 0, right: 0, top: TOP + (k + 1) * BAND, height: 2, background: "#C9D6EE" }} />
        ))}
        <div style={{ position: "absolute", top: 0, bottom: 0, left: 92, width: 2, background: "#EDB1B1" }} />
        {LINES.map((l, i) => {
          const n = Math.max(0, Math.min(l.length, left));
          left -= l.length;
          return (
            <div key={i} style={{ position: "absolute", left: 116, top: TOP + i * BAND + 6, height: BAND, lineHeight: `${BAND}px`, fontFamily: P.hand, fontSize: i === 0 ? 50 : 44, fontWeight: i === 0 ? 700 : 500, color: P.blue, whiteSpace: "nowrap", textDecoration: i === 0 && n === l.length ? "underline" : undefined }}>
              {l.slice(0, n)}
            </div>
          );
        })}
        {TICKED.map((line, i) => (
          <div key={line} style={{ position: "absolute", left: 780, top: TOP + line * BAND - 2 }}>
            <Tick k={prog(f, marks + i * 4, 8, GLIDE)} />
          </div>
        ))}
        {/* The examiner's score */}
        <div style={{ position: "absolute", left: 600, top: -60, width: 230, height: 190, opacity: Math.min(1, stamp * 2), transform: `scale(${mix(1.6, 1, stamp)}) rotate(-8deg)` }}>
          <svg width={230} height={190} style={{ position: "absolute", inset: 0 }}>
            <ellipse cx={115} cy={95} rx={104} ry={80} fill="none" stroke={P.red} strokeWidth={6} />
          </svg>
          <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: P.hand, fontWeight: 700, fontSize: 104, color: P.red }}>6/10</div>
        </div>
        {/* What's missing */}
        <div style={{ position: "absolute", left: 116, top: TOP + 7 * BAND + 26, width: 420, height: 250, border: `4px dashed ${P.red}`, borderRadius: 16, opacity: note, transform: `scale(${mix(0.9, 1, note)})` }} />
        <div style={{ position: "absolute", left: 560, top: TOP + 8 * BAND + 20, fontFamily: P.hand, fontWeight: 700, fontSize: 60, color: P.red, lineHeight: 1, opacity: note, transform: `translateX(${mix(30, 0, note)}px) rotate(-4deg)` }}>
          ← Add the
          <br />
          diagram
        </div>
      </div>

      {/* The camera's frame and its flash */}
      <div style={{ ...at(460, 40), width: 1000, height: 1000, opacity: finder, transform: `scale(${mix(1.08, 1, finder)})` }}>
        {[
          { left: 0, top: 0, borderLeft: 1, borderTop: 1 },
          { right: 0, top: 0, borderRight: 1, borderTop: 1 },
          { left: 0, bottom: 0, borderLeft: 1, borderBottom: 1 },
          { right: 0, bottom: 0, borderRight: 1, borderBottom: 1 },
        ].map((c, i) => (
          <div
            key={i}
            style={{
              position: "absolute",
              width: 110,
              height: 110,
              left: c.left,
              right: c.right,
              top: c.top,
              bottom: c.bottom,
              borderLeft: c.borderLeft ? `8px solid ${P.ink}` : undefined,
              borderRight: c.borderRight ? `8px solid ${P.ink}` : undefined,
              borderTop: c.borderTop ? `8px solid ${P.ink}` : undefined,
              borderBottom: c.borderBottom ? `8px solid ${P.ink}` : undefined,
              borderRadius: 18,
            }}
          />
        ))}
      </div>
      <div style={{ position: "absolute", inset: 0, background: "#fff", opacity: flash * 0.85 }} />

      {/* Prep's marking */}
      <div style={{ ...at(1110 + mix(640, 0, card), 170), opacity: Math.min(1, card * 1.6) }}>
        <Card pad={36} radius={24} style={{ width: 680, boxShadow: P.lift }}>
          <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
            <Logo size={52} />
            <div style={{ fontSize: 30, fontWeight: 700, flex: 1 }}>Marked like your examiner</div>
          </div>
          <div style={{ display: "flex", alignItems: "baseline", gap: 14, marginTop: 24 }}>
            <span style={{ fontSize: 96, fontWeight: 800, letterSpacing: "-0.05em", lineHeight: 1, opacity: prog(f, examiner, 8) }}>6/10</span>
            <span style={{ fontSize: 26, fontWeight: 600, color: P.muted, opacity: prog(f, examiner + 4, 8) }}>4 marks to find</span>
          </div>
          <div style={{ height: 1, background: P.line, margin: "24px 0 10px" }} />
          {ROWS.map(([label, ok], i) => {
            const t = prog(f, ok ? marks + i * 4 : examiner + 6 + (i - 3) * 4, 10);
            const Icon = ok ? Check : X;
            return (
              <div key={label} style={{ display: "flex", alignItems: "center", gap: 16, height: 62, opacity: t, transform: `translateX(${mix(30, 0, t)}px)` }}>
                <div style={{ width: 38, height: 38, borderRadius: 99, background: ok ? P.ink : "#fff", border: ok ? "none" : `2.5px solid ${P.red}`, display: "flex", alignItems: "center", justifyContent: "center" }}>
                  <Icon size={22} color={ok ? "#fff" : P.red} strokeWidth={3} />
                </div>
                <div style={{ flex: 1, fontSize: 30, fontWeight: 600, color: ok ? P.ink : P.ink }}>{ok ? label : <Marker k={sweep(f, missing + (i - 3) * 4, 9)}>{label}</Marker>}</div>
                <div style={{ fontSize: 28, fontWeight: 700, color: ok ? P.muted : P.red, fontVariantNumeric: "tabular-nums" }}>{ok ? "2/2" : "0/2"}</div>
              </div>
            );
          })}
        </Card>
      </div>

      {Array.from({ length: 9 }, (_, i) => write + 2 + i * 5).map((t, i) => (
        <Sfx key={t} at={t} name={`key-${(i % 6) + 1}`} volume={0.25} rate={0.8} />
      ))}
      <Sfx at={snap - 12} name="k-select_003" volume={0.45} />
      <Sfx at={snap} name="shutter-modern" volume={0.9} />
      <Sfx at={prep - 4} name="k-maximize_004" volume={0.5} />
      {TICKED.map((_, i) => (
        <Sfx key={`t${i}`} at={marks + i * 4} name="tick" volume={0.7} />
      ))}
      <Sfx at={examiner - 1} name="k-drop_003" volume={0.8} />
      <Sfx at={examiner + 6} name="pop" volume={0.4} />
      <Sfx at={missing - 4} name="swoosh" volume={0.45} />
      <Sfx at={S.frames - 12} name="whoosh" volume={0.45} />
    </Shot>
  );
}
