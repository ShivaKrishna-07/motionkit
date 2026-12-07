// Library: what Prep holds, then how you get to it. Notes, Syllabus and Past papers land as they're named; the app
// rises and a cursor picks the real path (JNTUH, one of the 9 branches, the year, the subject) on the words, each
// pick joining the trail; then the subject page opens with everything in it, its tabs marked on "all in one place".
import { useCurrentFrame } from "remotion";
import { CalendarDays, ChevronRight, FileText, GraduationCap, Layers, ListChecks, NotebookPen, type LucideIcon } from "lucide-react";
import { Cursor, cursorAt } from "../../../kit/devices";
import { GLIDE, IN, mix, prog, spr } from "../../../engine/motion";
import { Sfx, useScene } from "../../../engine/film";
import { P } from "../theme";
import { Badge, Card, IconBox, Ring, Shot, Window, at, sweep } from "../ui";
import { BODY_Y, CAMERA_ORIGIN, HANDOFF, HANDOFF_SCALE, NotesBody, SubjectHeader, WIN } from "../subject";

const RESOURCES: { icon: LucideIcon; title: string; line: string; files: string[] }[] = [
  { icon: NotebookPen, title: "Notes", line: "Every unit, as PDFs", files: ["Unit 1 · Introduction", "Unit 2 · Processes", "Unit 3 · Deadlocks"] },
  { icon: ListChecks, title: "Syllabus", line: "What the exam can ask", files: ["5 units", "38 topics", "R22 regulation"] },
  { icon: FileText, title: "Past papers", line: "Previous years' papers", files: ["Jul 2023", "Jan 2023", "Sep 2022"] },
];

type Level = { title: string; icon: LucideIcon; cols: number; w: number; h: number; items: [string, string][]; pick: number };
const LEVELS: Level[] = [
  { title: "Choose your university", icon: GraduationCap, cols: 2, w: 700, h: 160, items: [["JNTUH", "PYQs based on the JNTUH syllabus"], ["VBIT", "PYQs based on the VBIT syllabus"]], pick: 0 },
  {
    title: "Choose your branch",
    icon: Layers,
    cols: 3,
    w: 464,
    h: 136,
    items: [
      ["CSE", "Computer Science & Engineering"],
      ["IT", "Information Technology"],
      ["CSD", "Computer Science & Design"],
      ["CSC", "CS & Cloud Computing"],
      ["CSM", "CS & Machine Learning"],
      ["Mech", "Mechanical"],
      ["Civil", "Civil"],
      ["ECE", "Electronics & Communication"],
      ["EEE", "Electrical & Electronics"],
    ],
    pick: 0,
  },
  { title: "Choose your year", icon: CalendarDays, cols: 2, w: 700, h: 136, items: [["1st Year", ""], ["2nd Year", ""], ["3rd Year", ""], ["4th Year", ""]], pick: 1 },
  { title: "Choose your subject", icon: NotebookPen, cols: 2, w: 700, h: 136, items: [["Operating Systems", "5 units"], ["DBMS", "5 units"], ["Software Engineering", "5 units"], ["Discrete Mathematics", "5 units"]], pick: 0 },
];
const TRAIL = ["JNTUH", "CSE", "2nd Year", "Operating Systems"];
const GRID = { x: 56, y: 236, gap: 20 };

/** Where a level's card sits in the window, and its centre in the frame */
function cell(l: Level, i: number) {
  const c = i % l.cols;
  const r = Math.floor(i / l.cols);
  const x = GRID.x + c * (l.w + GRID.gap);
  const y = GRID.y + r * (l.h + GRID.gap);
  return { x, y, cx: WIN.x + x + l.w / 2, cy: BODY_Y + y + l.h / 2 };
}

export function Library() {
  const f = useCurrentFrame();
  const S = useScene("library");
  const named = [S.word(0), S.word(1), S.word(3)];
  const rise = S.word(5) - 6;
  const picks = [S.word(7), S.word(9), S.word(10), S.word(12)];
  const ins = [rise + 8, picks[0] + 6, picks[1] + 6, picks[2] + 3];
  const outs = [picks[0] + 6, picks[1] + 6, picks[2] + 3, picks[3] + 6];
  const page = outs[3];
  const all = [S.word(13), S.word(14) + 1, S.word(15)];

  const win = spr(f, rise, { damping: 20, stiffness: 120 });
  const pickerOut = prog(f, page - 2, 8, IN);
  const pageIn = prog(f, page, 12);

  const path = [
    { at: rise, x: 1500, y: 1060 },
    { at: picks[0], x: cell(LEVELS[0], 0).cx - 40, y: cell(LEVELS[0], 0).cy + 10, click: true },
    { at: picks[1], x: cell(LEVELS[1], 0).cx - 60, y: cell(LEVELS[1], 0).cy + 8, click: true },
    { at: picks[2], x: cell(LEVELS[2], 1).cx - 60, y: cell(LEVELS[2], 1).cy + 8, click: true },
    { at: picks[3], x: cell(LEVELS[3], 0).cx - 60, y: cell(LEVELS[3], 0).cy + 8, click: true },
    { at: page + 18, x: 1560, y: 880 },
    { at: S.frames, x: HANDOFF.x, y: HANDOFF.y },
  ];
  const cur = cursorAt(f, path);
  const curFade = prog(f, rise + 4, 8);
  // The camera starts the push the heatmap carries on
  const push = prog(f, all[2] + 6, S.frames - all[2] - 6, GLIDE);

  return (
    <Shot frames={S.frames} enter="whipL" exit="none" push={0}>
      {/* Beat 1: what it holds */}
      {RESOURCES.map((r, i) => {
        const t = i === 0 ? 1 : spr(f, named[i] - 2, { damping: 15, stiffness: 170 });
        const lift = Math.sin(prog(f, named[i] - 2, 14) * Math.PI);
        const out = prog(f, rise - 4 + i * 2, 12, IN);
        return (
          <div key={r.title} style={{ ...at(222 + i * 506, 360 + mix(24, 0, t) - lift * 14 - out * 340), opacity: mix(0.4, 1, Math.min(1, t)) * (1 - out), transform: `scale(${mix(0.94, 1, t) + 0.04 * lift})`, filter: out > 0 ? `blur(${out * 10}px)` : undefined }}>
            <Card pad={36} radius={22} style={{ width: 470, height: 360, boxShadow: P.lift }}>
              <IconBox icon={r.icon} size={76} />
              <div style={{ fontSize: 58, fontWeight: 800, letterSpacing: "-0.04em", marginTop: 26 }}>{r.title}</div>
              <div style={{ fontSize: 27, color: P.muted, marginTop: 6 }}>{r.line}</div>
              <div style={{ display: "flex", gap: 10, marginTop: 26, flexWrap: "wrap" }}>
                {r.files.slice(0, 2).map((x) => (
                  <Badge key={x} tone="soft" size={19}>
                    {x}
                  </Badge>
                ))}
              </div>
            </Card>
          </div>
        );
      })}

      {/* Beat 2 and 3: the app */}
      {f >= rise - 2 && (
        <div style={{ ...at(WIN.x, WIN.y + mix(820, 0, win)), opacity: Math.min(1, win * 2), transform: `scale(${mix(1, HANDOFF_SCALE, push)})`, transformOrigin: CAMERA_ORIGIN }}>
          <Window width={WIN.w} height={WIN.h}>
            {/* The picker: a title, the trail so far, the level's choices */}
            <div style={{ position: "absolute", inset: 0, opacity: 1 - pickerOut }}>
              {LEVELS.map((l, li) => {
                const vis = f >= ins[li] - 1 && f < outs[li] + 8;
                if (!vis) return null;
                const tin = prog(f, ins[li], 9);
                const tout = prog(f, outs[li], 7, IN);
                return (
                  <div key={l.title} style={{ position: "absolute", inset: 0 }}>
                    <div style={{ position: "absolute", left: 56, top: 34, fontSize: 52, fontWeight: 800, letterSpacing: "-0.04em", opacity: tin * (1 - tout) }}>{l.title}</div>
                    {l.items.map(([name, line], i) => {
                      const c = cell(l, i);
                      const ti = prog(f, ins[li] + i * 0.7, 9);
                      const chosen = i === l.pick ? prog(f, picks[li] - 1, 4) : 0;
                      return (
                        <div key={name} style={{ position: "absolute", left: c.x + mix(140, 0, ti) - tout * 160, top: c.y, opacity: Math.min(1, ti * 1.8) * (1 - tout) }}>
                          <Card pad={0} radius={14} style={{ width: l.w, height: l.h, display: "flex", alignItems: "center", gap: 20, padding: "0 26px", background: chosen > 0.5 ? P.ink : P.card, color: chosen > 0.5 ? "#fff" : P.ink, transform: `scale(${1 - 0.03 * Math.sin(chosen * Math.PI)})` }}>
                            <IconBox icon={l.icon} size={56} style={chosen > 0.5 ? { background: "#222", borderColor: "#333" } : undefined} />
                            <div style={{ flex: 1 }}>
                              <div style={{ fontSize: 34, fontWeight: 800, letterSpacing: "-0.025em" }}>{name}</div>
                              {line && <div style={{ fontSize: 21, color: chosen > 0.5 ? "#bbb" : P.muted, marginTop: 2 }}>{line}</div>}
                            </div>
                            <ChevronRight size={30} color={chosen > 0.5 ? "#fff" : P.faint} />
                          </Card>
                        </div>
                      );
                    })}
                  </div>
                );
              })}
              {/* The trail */}
              <div style={{ position: "absolute", left: 56, top: 130, display: "flex", alignItems: "center", gap: 14 }}>
                {TRAIL.map((x, i) => {
                  const t = spr(f, picks[i] + 2, { damping: 14, stiffness: 220 });
                  if (f < picks[i] + 2) return null;
                  return (
                    <div key={x} style={{ display: "flex", alignItems: "center", gap: 14, transform: `scale(${t})`, transformOrigin: "left center" }}>
                      {i > 0 && <ChevronRight size={28} color={P.faint} />}
                      <Badge size={28}>{x}</Badge>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* The subject page */}
            {f >= page - 1 && (
              <>
                <SubjectHeader active={0} marks={all.map((a) => sweep(f, a, 8))} style={{ opacity: pageIn, transform: `translateY(${mix(24, 0, pageIn)}px)` }} />
                <NotesBody arrive={(i) => prog(f, page + 3 + i * 3, 12)} />
              </>
            )}
          </Window>
        </div>
      )}

      <Cursor x={cur.x} y={cur.y} press={cur.press} opacity={curFade} />
      <Ring x={cur.x} y={cur.y} k={cur.ring} />

      <Sfx at={named[1] - 2} name="k-drop_002" volume={0.6} />
      <Sfx at={named[2] - 2} name="k-drop_003" volume={0.6} />
      <Sfx at={rise - 4} name="whoosh" volume={0.6} />
      <Sfx at={rise + 4} name="k-maximize_004" volume={0.5} />
      {picks.map((p, i) => (
        <Sfx key={i} at={p} name="mouse-click" volume={0.8} />
      ))}
      <Sfx at={page} name="k-select_003" volume={0.5} />
      {all.map((a, i) => (
        <Sfx key={`a${i}`} at={a} name="k-pluck_001" volume={0.5} />
      ))}
    </Shot>
  );
}

