// Plan: "I have 5 hours" typed into Prep. The box moves aside and five hours drop in, biggest marks first; then a
// card shows how much of the paper that covers, on the JNTUH pattern (Part A's ten one-mark parts, Part B's five
// either/or pairs), filling as each hour is ticked off and landing on "covered".
import { interpolate, useCurrentFrame } from "remotion";
import { ArrowUp, Check, Sparkles } from "lucide-react";
import { CLAMP, mix, prog, spr } from "../../../engine/motion";
import { Sfx, useScene } from "../../../engine/film";
import { P } from "../theme";
import { Badge, Card, Marker, Shot, at, sweep } from "../ui";

const ASK = "I have 5 hours";
const HOURS = [
  { time: "10 PM", topic: "Deadlocks · Banker's algorithm", unit: "Unit 3", marks: 12 },
  { time: "11 PM", topic: "CPU scheduling", unit: "Unit 2", marks: 12 },
  { time: "12 AM", topic: "Paging & page replacement", unit: "Units 3–4", marks: 10 },
  { time: "1 AM", topic: "Semaphores", unit: "Unit 2", marks: 10 },
  { time: "2 AM", topic: "Part A quick answers", unit: "All units", marks: 6 },
];
const TOTAL = 60;
/** What each ticked hour fills on the paper: Part A parts (a–j) and Part B pairs */
const FILLS = [
  { a: [0, 1], b: [2] },
  { a: [2, 3], b: [1] },
  { a: [], b: [3] },
  { a: [], b: [0] },
];
const PAIRS = ["Q2/3", "Q4/5", "Q6/7", "Q8/9", "Q10/11"];

export function Plan() {
  const f = useCurrentFrame();
  const S = useScene("plan");
  const typeAt = S.word(0) - 6;
  const five = S.word(4);
  const send = S.word(5) + 6;
  const plans = S.word(7);
  const biggest = S.word(9);
  const shows = S.word(12);
  const covered = S.word(20);
  const ticks = HOURS.slice(0, 4).map((_, i) => shows + 8 + i * 11);

  const n = Math.max(0, Math.min(ASK.length, Math.floor((f - typeAt) / 2)));
  const press = interpolate(f, [send - 3, send, send + 5], [0, 1, 0], CLAMP);
  const dock = spr(f, send + 3, { damping: 20, stiffness: 120 });
  const card = spr(f, shows - 4, { damping: 18, stiffness: 140 });
  const listX = mix(490, 120, card);
  const box = { x: mix(344, listX, dock), y: mix(480, 96, dock), w: mix(1100, 940, dock), s: mix(1.12, 1, dock) };
  const done = (i: number) => prog(f, ticks[i], 8);
  const marks = HOURS.slice(0, 4).reduce((sum, h, i) => sum + h.marks * done(i), 0);
  const pct = Math.round((marks / TOTAL) * 100);
  const final = prog(f, covered - 2, 10);

  return (
    <Shot frames={S.frames} enter="whipUp" exit="zoom" push={0.03} inDur={13}>
      {/* The ask */}
      <div style={{ ...at(box.x, box.y), width: box.w, transform: `scale(${box.s})`, transformOrigin: "left top" }}>
        <Card pad={0} radius={20} style={{ height: 108, display: "flex", alignItems: "center", padding: "0 18px 0 30px", gap: 18, boxShadow: P.lift }}>
          <Sparkles size={34} color={P.ink} strokeWidth={1.8} />
          <div style={{ flex: 1, fontSize: 40, fontWeight: 600, letterSpacing: "-0.02em", color: n ? P.ink : P.faint }}>
            {n === 0 ? (
              "Ask Prep anything…"
            ) : n < 7 ? (
              ASK.slice(0, n)
            ) : (
              <>
                {"I have "}
                <Marker k={sweep(f, five + 2, 10)}>{ASK.slice(7, n)}</Marker>
              </>
            )}
            {n > 0 && n < ASK.length && <span style={{ display: "inline-block", width: 3, height: 42, background: P.ink, marginLeft: 3, verticalAlign: "middle" }} />}
          </div>
          <div style={{ width: 70, height: 70, borderRadius: 99, background: P.ink, display: "flex", alignItems: "center", justifyContent: "center", transform: `scale(${1 - press * 0.15})` }}>
            <ArrowUp size={34} color="#fff" strokeWidth={2.4} />
          </div>
        </Card>
      </div>

      {/* The five hours */}
      <div style={{ ...at(listX, 248), width: 940, display: "flex", alignItems: "center", gap: 16, opacity: prog(f, plans - 4, 10) }}>
        <span style={{ fontSize: 30, fontWeight: 700, color: P.muted }}>Your 5 hours</span>
        <span style={{ fontSize: 30, fontWeight: 800, marginLeft: "auto", opacity: prog(f, biggest - 3, 8) }}>
          <Marker k={sweep(f, biggest, 10)}>Biggest marks first</Marker>
        </span>
      </div>
      {HOURS.map((h, i) => {
        const t = spr(f, plans + i * 4, { damping: 16, stiffness: 180 });
        const pulse = Math.sin(prog(f, biggest + 4 + i * 3, 10) * Math.PI);
        const d = i < 4 ? done(i) : 0;
        return (
          <div key={h.time} style={{ ...at(listX, 312 + i * 128 + mix(-50, 0, t)), opacity: Math.min(1, t * 1.8), transform: `scale(${mix(0.94, 1, t)})` }}>
            <Card pad={0} radius={16} style={{ width: 940, height: 112, display: "flex", alignItems: "center", padding: "0 28px", gap: 24 }}>
              <div style={{ width: 44, height: 44, borderRadius: 99, border: `2.5px solid ${d > 0.5 ? P.ink : "#D6D6D6"}`, background: d > 0.5 ? P.ink : "#fff", display: "flex", alignItems: "center", justifyContent: "center", transform: `scale(${1 + 0.2 * Math.sin(d * Math.PI)})` }}>
                {d > 0.5 && <Check size={26} color="#fff" strokeWidth={3} />}
              </div>
              <div style={{ width: 104, fontSize: 28, fontWeight: 700, color: P.muted, fontVariantNumeric: "tabular-nums" }}>{h.time}</div>
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: 32, fontWeight: 700, letterSpacing: "-0.02em", textDecoration: d > 0.5 ? "line-through" : undefined, textDecorationThickness: 2, color: d > 0.5 ? P.muted : P.ink }}>{h.topic}</div>
                <div style={{ fontSize: 21, color: P.muted, marginTop: 2 }}>{h.unit}</div>
              </div>
              <Badge size={26} style={{ transform: `scale(${1 + 0.14 * pulse})` }}>
                {h.marks} marks
              </Badge>
            </Card>
          </div>
        );
      })}

      {/* How much of the paper that covers */}
      <div style={{ ...at(1140 + mix(700, 0, card), 236), opacity: Math.min(1, card * 1.6) }}>
        <Card pad={40} radius={24} style={{ width: 660, boxShadow: P.lift }}>
          <div style={{ fontSize: 30, fontWeight: 700, color: P.muted }}>Paper covered</div>
          <div style={{ fontSize: 172, fontWeight: 800, letterSpacing: "-0.055em", lineHeight: 1, marginTop: 10, fontVariantNumeric: "tabular-nums", transform: `scale(${1 + 0.06 * Math.sin(final * Math.PI)})`, transformOrigin: "left center" }}>
            <Marker k={sweep(f, covered, 10)}>{pct}%</Marker>
          </div>
          <div style={{ height: 12, borderRadius: 6, background: P.line, marginTop: 26, overflow: "hidden" }}>
            <div style={{ width: `${(marks / TOTAL) * 100}%`, height: "100%", background: P.ink, borderRadius: 6 }} />
          </div>
          <div style={{ fontSize: 22, fontWeight: 700, color: P.muted, marginTop: 34 }}>Part A · ten 1-mark parts</div>
          <div style={{ display: "flex", gap: 8, marginTop: 12 }}>
            {"abcdefghij".split("").map((c, j) => {
              const k = Math.max(0, ...FILLS.map((x, i) => (x.a.includes(j) ? done(i) : 0)));
              return (
                <div key={c} style={{ width: 50, height: 50, borderRadius: 10, border: `1.5px solid ${k > 0.5 ? P.ink : P.line}`, background: k > 0.5 ? P.ink : P.sunken, color: k > 0.5 ? "#fff" : P.faint, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 20, fontWeight: 700 }}>
                  {c}
                </div>
              );
            })}
          </div>
          <div style={{ fontSize: 22, fontWeight: 700, color: P.muted, marginTop: 26 }}>Part B · five 10-mark questions</div>
          <div style={{ display: "flex", gap: 10, marginTop: 12 }}>
            {PAIRS.map((q, j) => {
              const k = Math.max(0, ...FILLS.map((x, i) => (x.b.includes(j) ? done(i) : 0)));
              return (
                <div key={q} style={{ width: 106, height: 58, borderRadius: 12, border: `1.5px solid ${k > 0.5 ? P.ink : P.line}`, background: k > 0.5 ? P.ink : P.sunken, color: k > 0.5 ? "#fff" : P.muted, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 21, fontWeight: 700, transform: `scale(${1 + 0.12 * Math.sin(k * Math.PI)})` }}>
                  {q}
                </div>
              );
            })}
          </div>
        </Card>
      </div>

      {ASK.split("").map((c, i) =>
        i % 2 === 0 && c !== " " ? <Sfx key={i} at={typeAt + i * 2} name={`key-${(i % 6) + 1}`} volume={0.45} /> : null,
      )}
      <Sfx at={five + 2} name="swoosh" volume={0.35} />
      <Sfx at={send} name="mouse-click" volume={0.8} />
      <Sfx at={send + 3} name="whoosh" volume={0.45} />
      {HOURS.map((_, i) => (
        <Sfx key={`h${i}`} at={plans + i * 4} name="k-drop_002" volume={0.45} />
      ))}
      <Sfx at={biggest} name="swoosh" volume={0.4} />
      <Sfx at={shows - 4} name="k-maximize_004" volume={0.5} />
      {ticks.map((t, i) => (
        <Sfx key={`t${i}`} at={t} name="k-select_003" volume={0.45} />
      ))}
      <Sfx at={covered} name="k-confirmation_004" volume={0.6} />
      <Sfx at={S.frames - 12} name="whoosh" volume={0.45} />
    </Shot>
  );
}

