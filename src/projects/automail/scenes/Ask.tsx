// "Ask anything, like, when is my interview? You get the answer, and the exact email it came from."
// The app's Smart Search Assistant: the question types in, the answer comes back with the time in bold and a
// source under it, and on "exact email" the pointer opens the source: the email itself slides in with the line
// the answer came from highlighted.
import { useCurrentFrame } from "remotion";
import { ArrowUp, FileText, Mail, Search } from "lucide-react";
import { CAT, SHADOW, UI } from "../theme";
import { mix, prog, spr } from "../../../engine/motion";
import { Sfx, useScene } from "../../../engine/film";
import { ClickRing, Cursor, cursorAt } from "../../../kit/devices";
import { Avatar, CatChip, LogoMark, MicroLabel, Shot, Sidebar, Window } from "../ui";

const WIN = { x: 140, y: 86, w: 1640, h: 908 };
const SIDE = 270;
const MAIN = { x: WIN.x + SIDE, y: WIN.y + 44 };
const COL = { x: 60, w: 790 };
const QUESTION = "When is my interview?";
const ANSWER: { text: string; bold?: boolean }[] = [
  { text: "Your interview with Northwind Labs is on " },
  { text: "Thursday, Dec 11 at 11:00 AM", bold: true },
  { text: ", on Google Meet." },
];
const ANSWER_LEN = ANSWER.reduce((a, s) => a + s.text.length, 0);
const SUGGEST = ["When is my interview?", "What do I owe Rahul?", "Bills due this week"];

export function Ask() {
  const f = useCurrentFrame();
  const S = useScene("ask");
  const typeAt = S.word(3) - 4;
  const typeEnd = typeAt + QUESTION.length * 1.3;
  const sendAt = Math.round(typeEnd) + 6;
  const answerAt = S.word(7);
  const sourceAt = S.word(11);
  const openAt = S.word(13) + 6;
  const win = spr(f, 0, { damping: 19, stiffness: 140 });
  const asked = prog(f, sendAt + 2, 10);
  const panel = spr(f, openAt + 2, { damping: 20, stiffness: 160 });
  const mark = prog(f, openAt + 12, 16);
  const shown = Math.max(0, Math.min(ANSWER_LEN, Math.floor((f - answerAt) / 0.55)));

  const c = cursorAt(f, [
    { at: 0, x: 1500, y: 1000 },
    { at: sendAt - 12, x: MAIN.x + COL.x + COL.w - 40, y: MAIN.y + 790 },
    { at: sendAt, x: MAIN.x + COL.x + COL.w - 40, y: MAIN.y + 790, click: true },
    { at: openAt - 14, x: MAIN.x + COL.x + 300, y: MAIN.y + 452 },
    { at: openAt, x: MAIN.x + COL.x + 300, y: MAIN.y + 452, click: true },
    { at: openAt + 40, x: MAIN.x + COL.x + 420, y: MAIN.y + 940 },
  ]);

  return (
    <Shot frames={S.frames}>
      <div style={{ position: "absolute", left: WIN.x, top: WIN.y, opacity: Math.min(1, win * 2), transform: `translateY(${mix(90, 0, win)}px) scale(${mix(0.95, 1, win)})` }}>
        <Window w={WIN.w} h={WIN.h} title="Auto Mail — AI Search">
          <Sidebar active="search" w={SIDE} counts={{ Professional: 412, Personal: 186, Notification: 903, Finance: 241, Newsletter: 548, Job: 64 }} />
          <div style={{ position: "relative", flex: 1, background: UI.surface }}>
            {/* Header */}
            <div style={{ position: "absolute", left: COL.x, top: 36, display: "flex", alignItems: "center", gap: 18 }}>
              <span style={{ width: 60, height: 60, borderRadius: 16, background: UI.primarySoft, display: "grid", placeItems: "center" }}>
                <Search size={30} color={UI.primary} strokeWidth={2.6} />
              </span>
              <div style={{ display: "flex", flexDirection: "column" }}>
                <span style={{ fontSize: 36, fontWeight: 800, letterSpacing: "-0.03em" }}>Smart Search Assistant</span>
                <span style={{ fontSize: 21, color: UI.muted }}>Ask anything about your emails</span>
              </div>
            </div>
            {/* Suggestions, until the question is asked */}
            <div style={{ position: "absolute", left: COL.x, top: 140, display: "flex", gap: 12, opacity: 1 - asked }}>
              {SUGGEST.map((s, i) => {
                const k = spr(f, S.word(1) + i * 3, { damping: 16, stiffness: 220 });
                return (
                  <span key={s} style={{ padding: "12px 20px", borderRadius: 999, border: `1px solid ${UI.line}`, background: i === 0 && f >= typeAt ? UI.primarySoft : UI.surface, fontSize: 20, fontWeight: 600, color: UI.ink2, opacity: k, transform: `translateY(${mix(14, 0, k)}px)` }}>
                    {s}
                  </span>
                );
              })}
            </div>

            {/* The question */}
            <div style={{ position: "absolute", left: COL.x, width: COL.w, top: 150, display: "flex", justifyContent: "flex-end", opacity: asked, transform: `translateY(${mix(40, 0, asked)}px)` }}>
              <span style={{ padding: "18px 28px", borderRadius: "26px 26px 8px 26px", background: UI.ink, color: "#fff", fontSize: 32, fontWeight: 600 }}>{QUESTION}</span>
            </div>

            {/* The answer */}
            <div style={{ position: "absolute", left: COL.x, width: COL.w, top: 260, display: "flex", gap: 20, opacity: prog(f, answerAt - 8, 8) }}>
              <LogoMark size={52} />
              <div style={{ display: "flex", flexDirection: "column", gap: 22, flex: 1 }}>
                <span style={{ fontSize: 34, lineHeight: 1.45, fontWeight: 500, color: UI.ink }}>
                  {f < answerAt ? <Dots f={f} /> : <Typed n={shown} />}
                </span>
                <div style={{ display: "flex", flexDirection: "column", gap: 12, opacity: prog(f, sourceAt, 10), transform: `translateY(${mix(16, 0, prog(f, sourceAt, 12))}px)` }}>
                  <MicroLabel size={17}>Sources cited</MicroLabel>
                  <div style={{ width: 520, display: "flex", alignItems: "center", gap: 16, padding: "16px 20px", borderRadius: 18, border: `2px solid ${f >= openAt ? UI.primary : UI.line}`, background: f >= openAt ? UI.primarySoft : UI.surface, boxShadow: SHADOW.card, transform: `scale(${1 - 0.03 * Math.max(0, 1 - Math.abs(f - openAt) / 5)})` }}>
                    <span style={{ width: 46, height: 46, borderRadius: 12, background: CAT.Job.bg, display: "grid", placeItems: "center" }}>
                      <Mail size={24} color={CAT.Job.fg} />
                    </span>
                    <div style={{ display: "flex", flexDirection: "column", flex: 1 }}>
                      <span style={{ fontSize: 22, fontWeight: 800 }}>Interview invitation</span>
                      <span style={{ fontSize: 18, color: UI.muted }}>Northwind Labs · Dec 4</span>
                    </div>
                    <span style={{ padding: "4px 12px", borderRadius: 8, background: UI.ink, color: "#fff", fontSize: 17, fontWeight: 800 }}>1</span>
                  </div>
                </div>
              </div>
            </div>

            {/* The input */}
            <div style={{ position: "absolute", left: COL.x, width: COL.w, top: 750, height: 84, borderRadius: 22, border: `2px solid ${f >= typeAt && f < sendAt + 2 ? UI.primary : UI.line}`, background: UI.surface, boxShadow: SHADOW.card, display: "flex", alignItems: "center", padding: "0 14px 0 28px", gap: 14 }}>
              <span style={{ flex: 1, fontSize: 30, fontWeight: 500, color: f < typeAt || f >= sendAt + 2 ? UI.faint : UI.ink }}>
                {f < typeAt || f >= sendAt + 2 ? "Ask about your emails…" : QUESTION.slice(0, Math.floor((f - typeAt) / 1.3))}
                {f >= typeAt && f < sendAt + 2 && <span style={{ display: "inline-block", width: 3, height: 34, marginLeft: 2, background: UI.primary, verticalAlign: "middle", opacity: Math.floor(f / 8) % 2 ? 1 : 0.2 }} />}
              </span>
              <span style={{ width: 58, height: 58, borderRadius: 16, background: f >= typeEnd ? UI.ink : UI.line, display: "grid", placeItems: "center", transform: `scale(${1 - 0.1 * Math.max(0, 1 - Math.abs(f - sendAt) / 4)})` }}>
                <ArrowUp size={30} color="#fff" strokeWidth={2.8} />
              </span>
            </div>

            {/* The source email */}
            <div style={{ position: "absolute", top: 0, bottom: 0, right: 0, width: 500, background: UI.surface, borderLeft: `1px solid ${UI.line}`, boxShadow: "-30px 0 60px rgba(15,23,42,0.08)", transform: `translateX(${mix(540, 0, panel)}px)`, padding: "36px 36px", display: "flex", flexDirection: "column", gap: 20 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                <FileText size={20} color={UI.primary} />
                <MicroLabel size={16} color={UI.primary}>Citation context</MicroLabel>
              </div>
              <span style={{ fontSize: 30, fontWeight: 800, letterSpacing: "-0.02em" }}>Interview invitation</span>
              <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
                <Avatar name="Northwind Labs" size={48} />
                <div style={{ display: "flex", flexDirection: "column", flex: 1 }}>
                  <span style={{ fontSize: 20, fontWeight: 800 }}>Northwind Labs</span>
                  <span style={{ fontSize: 16, color: UI.muted }}>Dec 4, 10:12 AM</span>
                </div>
                <CatChip cat="Job" size={15} />
              </div>
              <div style={{ height: 1, background: UI.line }} />
              <div style={{ display: "flex", flexDirection: "column", gap: 18, fontSize: 22, lineHeight: 1.55, color: UI.ink2 }}>
                <span>Hi there,</span>
                <span>Thanks for applying for the Product Designer role.</span>
                <span>
                  We'd love to meet you on{" "}
                  <span style={{ fontWeight: 800, color: UI.ink, backgroundImage: `linear-gradient(90deg, ${UI.highlight} 0%, ${UI.highlight} ${mark * 100}%, transparent ${mark * 100}%)`, borderRadius: 6, padding: "2px 4px" }}>Thursday, Dec 11 at 11:00 AM</span> on Google Meet.
                </span>
                <span style={{ color: UI.muted }}>See you then,
                  <br />
                  Hannah, Northwind Labs
                </span>
              </div>
            </div>
          </div>
        </Window>
      </div>

      <Cursor x={c.x} y={c.y} press={c.press} opacity={prog(f, 6, 10) * (1 - prog(f, openAt + 26, 10))} />
      <ClickRing x={c.x + 6} y={c.y + 4} t={c.ring} />

      <Sfx at={2} name="swoosh" volume={0.45} />
      {Array.from({ length: Math.floor(QUESTION.length / 2) }, (_, i) => (
        <Sfx key={i} at={typeAt + i * 2.6} name={`key-${(i % 6) + 1}`} volume={0.7} />
      ))}
      <Sfx at={sendAt} name="mouse-click" volume={0.9} />
      <Sfx at={sendAt + 2} name="pop" volume={0.5} />
      <Sfx at={answerAt} name="k-scroll_003" volume={0.6} />
      <Sfx at={sourceAt} name="k-select_003" volume={0.7} />
      <Sfx at={openAt} name="mouse-click" volume={0.9} />
      <Sfx at={openAt + 2} name="k-maximize_004" volume={0.7} />
      <Sfx at={openAt + 12} name="k-pluck_001" volume={0.6} />
      <Sfx at={S.frames - 10} name="whoosh" volume={0.45} />
    </Shot>
  );
}

/** The answer so far: n characters, the time in bold */
function Typed({ n }: { n: number }) {
  let left = n;
  return (
    <>
      {ANSWER.map((s, i) => {
        const part = s.text.slice(0, Math.max(0, left));
        left -= s.text.length;
        return part ? (
          <span key={i} style={s.bold ? { fontWeight: 800, color: UI.primaryInk } : undefined}>
            {part}
          </span>
        ) : null;
      })}
    </>
  );
}

function Dots({ f }: { f: number }) {
  return (
    <span style={{ display: "inline-flex", gap: 8, alignItems: "center", height: 48 }}>
      {[0, 1, 2].map((i) => (
        <span key={i} style={{ width: 12, height: 12, borderRadius: 99, background: UI.faint, opacity: 0.4 + 0.6 * Math.max(0, Math.sin((f - i * 4) / 4)) }} />
      ))}
    </span>
  );
}
