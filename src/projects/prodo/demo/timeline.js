// The demo film's clock. Its own music (public/audio/demo/music.mp3), measured: 94.8 BPM on one grid from
// 0.03 s, a hard drop at 10.157 s (beat 16), one final hit at 50.035 s (beat 79), then silence.
// The edit: the tension intro plus one more of its bars (so the problems get their time), the drop on
// "Meet Prodo", the groove with whole bars removed so the final hit lands on the closing card.
import vo from "./vo-data.js";

export const FPS = 30;
export const BEAT = 60 / 94.8;
export const BAR = 4 * BEAT;
const FIRST = 0.03;
const FILE = { drop: FIRST + 16 * BEAT, hit: FIRST + 79 * BEAT, end: 53.58, cutAt: FIRST + 48 * BEAT };

/** Film time of the drop: the intro and one repeated bar */
export const DROP = FILE.drop + BAR;

// lines: [voice line, start in seconds]. Before the drop: whole beats from the film's start. After it: beats
// per scene from the voice; the showcase takes up what's left so the close starts on the final hit.
const PLAN = [
  { id: "blank", lines: [["blank", 0.5]], beats: 6 },
  { id: "time", lines: [["time", 0.15]], beats: 3 },
  { id: "agency", lines: [["agency", 0.12]], beats: 4 },
  { id: "generic", lines: [["generic", 0.15]], until: DROP },
  { id: "meet", lines: [["meet", 0.9]], tail: 0.4, min: 3.6 },
  { id: "learns", lines: [["learns", 0.2]], tail: 0.5 },
  { id: "week", lines: [["week", 0.2]], tail: 0.9 },
  { id: "copy", lines: [["copy", 0.2]], tail: 1.0 },
  { id: "facts", lines: [["facts", 0.2]], tail: 0.8 },
  { id: "smart", lines: [["smart", 0.2]], tail: 0.6 },
  { id: "comet", lines: [["comet", 0.3]], tail: 0.9, pad: true },
  { id: "close", lines: [["close", 1.0]], after: 7.0 },
];

function timed(s) {
  return s.lines.map(([id, start]) => ({ id, start, end: start + vo[id].duration, words: vo[id].words.map((w) => ({ word: w.word, start: start + w.start, end: start + w.end })) }));
}

// After the drop the file has 63 beats to the final hit; whole bars come out of the groove to fit the scenes
const after = PLAN.filter((s) => s.tail !== undefined);
const beatsOf = Object.fromEntries(after.map((s) => [s.id, Math.ceil(Math.max(Math.max(...timed(s).map((l) => l.end)) + s.tail, s.min ?? 0) / BEAT - 1e-6)]));
const needed = Object.values(beatsOf).reduce((a, b) => a + b, 0);
const AVAILABLE = Math.round((FILE.hit - FILE.drop) / BEAT);
const CUT_BARS = Math.max(0, Math.floor((AVAILABLE - needed) / 4));
if (needed > AVAILABLE) throw new Error(`The scenes need ${needed} beats after the drop; the music has ${AVAILABLE}`);
beatsOf[after.find((s) => s.pad).id] += AVAILABLE - 4 * CUT_BARS - needed;

export const MUSIC_EDIT = [
  { from: 0, to: FILE.drop, at: 0 },
  { from: FILE.drop - BAR, to: FILE.drop, at: FILE.drop },
  { from: FILE.drop, to: FILE.cutAt, at: DROP },
  { from: FILE.cutAt + CUT_BARS * BAR, to: FILE.end, at: DROP + (FILE.cutAt - FILE.drop) },
];
export const HIT = DROP + (AVAILABLE - 4 * CUT_BARS) * BEAT;

let at = 0;
export const SCENES = PLAN.map((s) => {
  const lines = timed(s);
  const end = s.until ?? (s.after !== undefined ? at + s.after : at + (s.beats ?? beatsOf[s.id]) * BEAT);
  const length = end - at;
  const spoken = Math.max(...lines.map((l) => l.end));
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
