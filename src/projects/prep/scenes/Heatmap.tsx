// Heatmap: the same subject page, now its Syllabus tab. Each topic against the last eight papers lights up paper by
// paper on "lights up", the counts land as Prep's black badges, the topics re-sort hottest first on "hotter", and
// the hottest one gets its callout: asked in 7 of the last 8 papers, marked on "exam".
import { useCurrentFrame } from "remotion";
import { Cursor, cursorAt } from "../../../kit/devices";
import { IN, mix, prog, spr } from "../../../engine/motion";
import { Sfx, useScene } from "../../../engine/film";
import { P, heatOf } from "../theme";
import { Badge, Card, Marker, Ring, Shot, Window, at, sweep } from "../ui";
import { CAMERA_ORIGIN, HANDOFF, HANDOFF_SCALE, NotesBody, SubjectHeader, WIN, onCamera, tabCentre } from "../subject";

const PAPERS = ["Dec 19", "Nov 20", "Mar 21", "Aug 21", "Feb 22", "Sep 22", "Jan 23", "Jul 23"];
const TOPICS = [
  { t: "Process concept & PCB", u: 2, asked: [1, 0, 0, 1, 0, 1, 0, 0] },
  { t: "CPU scheduling", u: 2, asked: [1, 1, 0, 1, 1, 0, 1, 1] },
  { t: "Semaphores & critical section", u: 2, asked: [0, 1, 1, 0, 1, 0, 1, 1] },
  { t: "Deadlocks · Banker's algorithm", u: 3, asked: [1, 1, 1, 0, 1, 1, 1, 1] },
  { t: "Paging & segmentation", u: 3, asked: [1, 0, 1, 1, 0, 1, 1, 1] },
  { t: "Page replacement (FIFO, LRU)", u: 4, asked: [0, 1, 0, 1, 1, 0, 1, 1] },
  { t: "File allocation methods", u: 4, asked: [0, 0, 1, 0, 0, 1, 0, 0] },
  { t: "Disk scheduling", u: 5, asked: [1, 0, 0, 1, 0, 1, 0, 1] },
].map((x) => ({ ...x, n: x.asked.reduce((a, b) => a + b, 0) }));
/** Each topic's place once sorted hottest first (stable) */
const RANK = TOPICS.map((x, i) => ({ i, n: x.n }))
  .sort((a, b) => b.n - a.n || a.i - b.i)
  .reduce<number[]>((r, x, k) => ((r[x.i] = k), r), []);
const HOT = RANK.indexOf(0);

const TABLE = { top: 236, row: 62, cellX: 690, cell: 64, cellH: 42, gap: 12 };
const COLD = "#F0EEE8";

export function Heatmap() {
  const f = useCurrentFrame();
  const S = useScene("heatmap");
  const open = S.word(0) + 2;
  const lights = S.word(6);
  const up = S.word(7);
  const hotter = S.word(9);
  const topic = S.word(11);
  const more = S.word(13);
  const exam = S.word(19);

  // The cursor opens the Syllabus tab
  const tab = onCamera(tabCentre(1), HANDOFF_SCALE);
  const cur = cursorAt(f, [
    { at: 0, x: HANDOFF.x, y: HANDOFF.y },
    { at: open, x: tab.x - 6, y: tab.y + 4, click: true },
    { at: open + 30, x: 1610, y: 760 },
  ]);
  const curFade = 1 - prog(f, open + 22, 8);
  const swap = prog(f, open + 2, 10, IN);
  const tableIn = (i: number) => prog(f, open + 8 + i * 2, 12);

  const sort = (i: number) => spr(f, hotter + i * 1.2, { damping: 17, stiffness: 140 });
  const focus = prog(f, topic, 12);
  const call = spr(f, more - 4, { damping: 16, stiffness: 150 });
  const camera = prog(f, open + 6, 40);

  return (
    <Shot frames={S.frames} enter="none" exit="whipUp" push={0} outDur={11}>
      <div style={{ ...at(WIN.x, WIN.y), transform: `scale(${mix(HANDOFF_SCALE, 1.08, camera)}) translateY(${mix(0, -26, camera)}px)`, transformOrigin: CAMERA_ORIGIN }}>
        <Window width={WIN.w} height={WIN.h}>
          <SubjectHeader active={swap} marks={[0, 1, 2].map(() => 1 - prog(f, 2, 10))} />
          {swap < 1 && <NotesBody arrive={() => 1} fade={1 - swap} />}

          {/* The Syllabus tab: topics against papers */}
          {f >= open && (
            <div style={{ position: "absolute", left: 0, right: 0, top: TABLE.top, bottom: 0 }}>
              <div style={{ position: "absolute", left: 56, top: 0, fontSize: 19, fontWeight: 700, color: P.faint, letterSpacing: "0.08em", opacity: tableIn(0) }}>TOPIC</div>
              {PAPERS.map((p, j) => (
                <div key={p} style={{ position: "absolute", left: TABLE.cellX + j * (TABLE.cell + TABLE.gap) - 6, width: TABLE.cell + 12, top: 0, textAlign: "center", fontSize: 17, fontWeight: 600, color: P.faint, opacity: tableIn(0), whiteSpace: "nowrap" }}>
                  {p}
                </div>
              ))}
              {TOPICS.map((x, i) => {
                const k = sort(i);
                const y = 40 + mix(i, RANK[i], k) * TABLE.row;
                const hot = i === HOT;
                const t = tableIn(i + 1);
                return (
                  <div key={x.t} style={{ position: "absolute", left: 30, right: 30, top: y, height: TABLE.row - 8, opacity: Math.min(1, t * 1.6) * (hot ? 1 : mix(1, 0.4, focus)), transform: `translateX(${mix(40, 0, t)}px)`, zIndex: hot ? 2 : 1 }}>
                    <div style={{ position: "absolute", inset: 0, borderRadius: 12, background: hot ? P.yellowSoft : "transparent", opacity: focus, boxShadow: hot && focus > 0 ? `0 0 0 2px ${P.yellow}` : undefined }} />
                    <div style={{ position: "absolute", left: 26, top: 0, bottom: 0, display: "flex", alignItems: "center", gap: 14 }}>
                      <span style={{ fontSize: 16, fontWeight: 700, color: P.muted, background: P.sunken, border: `1px solid ${P.line}`, borderRadius: 7, padding: "3px 8px" }}>U{x.u}</span>
                      <span style={{ fontSize: 27, fontWeight: 600, letterSpacing: "-0.015em", whiteSpace: "nowrap" }}>{x.t}</span>
                    </div>
                    {x.asked.map((a, j) => {
                      const lit = a ? prog(f, lights + j * 2 + i * 0.6, 8) : 0;
                      return (
                        <div
                          key={j}
                          style={{
                            position: "absolute",
                            left: TABLE.cellX - 30 + j * (TABLE.cell + TABLE.gap),
                            top: (TABLE.row - 8 - TABLE.cellH) / 2,
                            width: TABLE.cell,
                            height: TABLE.cellH,
                            borderRadius: 9,
                            background: lit > 0 ? heatOf(x.n) : COLD,
                            opacity: a ? mix(0.25, 1, lit) : 1,
                            transform: `scale(${a ? 1 + 0.12 * Math.sin(lit * Math.PI) : 1})`,
                          }}
                        />
                      );
                    })}
                    <div style={{ position: "absolute", left: TABLE.cellX - 30 + 8 * (TABLE.cell + TABLE.gap) + 16, top: 0, bottom: 0, display: "flex", alignItems: "center", transform: `scale(${spr(f, up + i * 1.5, { damping: 12, stiffness: 240 })})` }}>
                      <Badge size={24}>{x.n}×</Badge>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </Window>
      </div>

      {/* The hottest topic's callout */}
      <div style={{ ...at(1166, 690 + mix(80, 0, call)), opacity: Math.min(1, call * 1.6), transform: `scale(${mix(0.92, 1, call)})` }}>
        <Card pad={34} radius={22} style={{ width: 640, boxShadow: P.lift }}>
          <div style={{ fontSize: 24, fontWeight: 700, color: P.muted }}>Deadlocks · Banker&apos;s algorithm</div>
          <div style={{ fontSize: 50, fontWeight: 800, letterSpacing: "-0.035em", lineHeight: 1.1, marginTop: 10 }}>
            Asked in <Marker k={sweep(f, exam - 2, 11)}>7 of the last 8</Marker> papers
          </div>
          <div style={{ display: "flex", gap: 10, marginTop: 22 }}>
            {TOPICS[HOT].asked.map((a, j) => {
              const d = spr(f, more + 2 + j * 2, { damping: 12, stiffness: 240 });
              return <div key={j} style={{ width: 54, height: 16, borderRadius: 8, background: a ? heatOf(7) : COLD, transform: `scaleX(${d})` }} />;
            })}
          </div>
        </Card>
      </div>

      <Cursor x={cur.x} y={cur.y} press={cur.press} opacity={curFade} />
      <Ring x={cur.x} y={cur.y} k={cur.ring} />

      <Sfx at={open} name="mouse-click" volume={0.8} />
      <Sfx at={open + 6} name="k-select_003" volume={0.45} />
      {PAPERS.map((_, j) => (
        <Sfx key={j} at={lights + j * 2} name="tick" volume={0.55} />
      ))}
      <Sfx at={up} name="k-pluck_001" volume={0.5} />
      <Sfx at={hotter - 2} name="k-scroll_003" volume={0.5} />
      <Sfx at={topic} name="pop" volume={0.45} />
      <Sfx at={more - 4} name="k-drop_003" volume={0.6} />
      <Sfx at={exam - 2} name="swoosh" volume={0.45} />
      <Sfx at={S.frames - 12} name="whoosh" volume={0.45} />
    </Shot>
  );
}

