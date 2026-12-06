// Version 2's clock. Same music and beat grid as version 1 (../timeline.js). Before the drop the scenes are
// version 1's; after it each scene lasts a whole number of beats, worked out from its voice, and the scene
// before the close is padded to a whole bar so the music's final hit lands on the closing card. The music is
// then cut to fit: whole bars of the groove repeated (or removed) after the drop.
import vo from "./vo-data.js";
import { BAR, BEAT, DROP, FILE, FPS } from "../timeline.js";

export { BAR, BEAT, DROP, FPS };

// lines: [voice line, start in seconds] or [voice line, "after", gap] (starts when the line before ends)
const PLAN = [
  // The opening has no voice: the music and the pictures carry it to the drop
  { id: "intro", lines: [], end: DROP },
  { id: "meet", lines: [["meet", 0.85]], tail: 0.5, min: 4.6 },
  { id: "website", lines: [["website", 0.3]], tail: 0.4, min: 3.4 },
  { id: "scan", lines: [["scan", 0.1]], tail: 0.45 },
  { id: "styles", lines: [["styles", 0.3]], tail: 0.5, min: 3.8 },
  { id: "agents", lines: [["agents", 0.2]], tail: 0.6, min: 3.3 },
  { id: "week", lines: [["plan", 0.25], ["create", "after", 0.08]], tail: 1.2, min: 6 },
  { id: "post", lines: [["post", 0.15]], tail: 1.0 },
  { id: "facts", lines: [["facts", 0.25]], tail: 0.9, min: 3.9 },
  { id: "real", lines: [["real", 0.6]], tail: 0.4, min: 6 },
  { id: "learn", lines: [["learn", 0.2]], tail: 0.6 },
  { id: "budget", lines: [["budget", 0.2]], tail: 0.6, min: 3.4, pad: true },
  { id: "close", lines: [["close", 1.0]], after: 6.2 },
];

function timed(s) {
  const lines = [];
  for (const [id, a, gap] of s.lines) {
    const start = a === "after" ? lines[lines.length - 1].end + gap : a;
    lines.push({ id, start, end: start + vo[id].duration, words: vo[id].words.map((w) => ({ word: w.word, start: start + w.start, end: start + w.end })) });
  }
  return lines;
}

// After the drop: beats per scene, then pad the last one so the whole run is whole bars
const after = PLAN.filter((s) => s.min !== undefined || s.tail !== undefined).filter((s) => s.id !== "close");
const beatsOf = Object.fromEntries(
  after.map((s) => {
    const spoken = Math.max(...timed(s).map((l) => l.end));
    return [s.id, Math.ceil(Math.max(spoken + s.tail, s.min ?? 0) / BEAT - 1e-6)];
  })
);
const totalBeats = Object.values(beatsOf).reduce((a, b) => a + b, 0);
const BARS = Math.ceil(totalBeats / 4);
beatsOf[after.find((s) => s.pad).id] += BARS * 4 - totalBeats;

/** The music edit: the file's drop is 24 bars before its final hit; the film needs BARS bars */
const extra = BARS - 24;
// Repeated (or removed) bars start 8 bars after the drop, inside the music's build, so the seam stays in one section
const AT = 8;
const A_END = FILE.drop + (AT + Math.max(extra, 0)) * BAR;
const B_FROM = FILE.drop + (AT + Math.max(-extra, 0)) * BAR;
export const MUSIC_EDIT = [
  { from: 0, to: DROP, at: 0 },
  { from: FILE.drop, to: A_END, at: DROP },
  { from: B_FROM, to: FILE.end, at: DROP + (A_END - FILE.drop) },
];
/** Film time of the music's final hit */
export const HIT = DROP + BARS * BAR;

let at = 0;
export const SCENES = PLAN.map((s) => {
  const lines = timed(s);
  const end = s.end ?? (s.after !== undefined ? at + s.after : at + beatsOf[s.id] * BEAT);
  const length = end - at;
  const spoken = lines.length ? Math.max(...lines.map((l) => l.end)) : 0;
  if (spoken > length) throw new Error(`Scene "${s.id}" is ${length.toFixed(2)} s but its voice runs ${spoken.toFixed(2)} s`);
  const from = Math.round(at * FPS);
  const scene = { id: s.id, start: at, length, lines, from, frames: Math.round(end * FPS) - from };
  at = end;
  return scene;
});
if (Math.abs(SCENES.find((s) => s.id === "close").start - HIT) > 0.01) throw new Error("The closing card must start on the music's final hit");

export const TOTAL_SECONDS = at;
export const TOTAL_FRAMES = Math.round(at * FPS);
export const scene = (id) => SCENES.find((s) => s.id === id);
