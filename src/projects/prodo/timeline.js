// The film's clock. The music sets the beat; the voice-over sets what must fit in each scene.
// Shared by the video, the music edit (scripts/edit-music.mjs) and the music plan.
import vo from "./vo-data.js";

export const FPS = 30;

// The music's beat grid, measured by scripts/analyze-music.mjs: 124.72 BPM, one grid through the whole file
// (the intro's first strong downbeat at 1.935 s, the drop at 17.330 s, exactly 32 beats later)
export const BEAT = 60 / 124.72;
export const BAR = 4 * BEAT;
export const FIRST = 1.935 - BAR;

/** Music file times */
export const FILE = { drop: 17.33, hit: 17.33 + 24 * BAR, end: 68.2 };
/** Two bars of the build, played twice so the final hit lands on the closing card */
const REPEAT = { from: FILE.drop + 4 * BAR, to: FILE.drop + 6 * BAR };

/** Film time of the drop: the intro's bar line where it cuts to the drop, under the logo's impact */
export const DROP = FIRST + 6 * BAR;

/** The music edit: pieces of the file and where each plays in the film (seconds) */
export const MUSIC_EDIT = [
  { from: 0, to: DROP, at: 0 },
  { from: FILE.drop, to: REPEAT.to, at: DROP },
  { from: REPEAT.from, to: FILE.end, at: DROP + (REPEAT.to - FILE.drop) },
];
/** Film time of the music's final hit */
export const HIT = MUSIC_EDIT[2].at + (FILE.hit - REPEAT.from);

// Scenes: before the drop they end on the intro's beats; after it, each lasts a whole number of beats,
// so every cut lands on the beat. `lines` are [voice line, start in the scene in seconds].
const PLAN = [
  { id: "hook", lines: [["hook", 0.4], ["week", 2.3]], end: FIRST + 2 * BAR },
  { id: "chaos", lines: [["chaos", 0.12]], end: FIRST + 17 * BEAT },
  { id: "what", lines: [["what", 0.3]], end: DROP },
  { id: "meet", lines: [["meet", 0.9]], beats: 9 },
  { id: "website", lines: [["website", 0.3]], beats: 8 },
  { id: "research", lines: [["research", 0.1]], beats: 9 },
  { id: "bible", lines: [["bible", 0.05]], beats: 10 },
  { id: "agents", lines: [["agents", 0.2]], beats: 8 },
  { id: "create", lines: [["create", 0.2]], beats: 14 },
  { id: "facts", lines: [["facts", 0.25]], beats: 12 },
  { id: "real", lines: [["real", 0.6]], beats: 15 },
  { id: "publish", lines: [["publish", 0.25]], beats: 10 },
  { id: "learn", lines: [["learn", 0.2]], beats: 9 },
  { id: "close", lines: [["close", 1.0]], end: HIT + 6.2 },
];

let at = 0;
/** Scenes with times in seconds and frames; each line keeps its words, timed inside the scene */
export const SCENES = PLAN.map((s) => {
  const lines = s.lines.map(([id, start]) => ({
    id,
    start,
    end: start + vo[id].duration,
    words: vo[id].words.map((w) => ({ word: w.word, start: start + w.start, end: start + w.end })),
  }));
  const end = s.end ?? at + s.beats * BEAT;
  const length = end - at;
  const spoken = Math.max(...lines.map((l) => l.end));
  if (spoken > length) throw new Error(`Scene "${s.id}" is ${length.toFixed(2)} s but its voice runs ${spoken.toFixed(2)} s`);
  // Frames from the absolute start and end, so rounding never leaves a gap between scenes
  const from = Math.round(at * FPS);
  const scene = { id: s.id, start: at, length, lines, from, frames: Math.round(end * FPS) - from };
  at = end;
  return scene;
});

if (Math.abs(SCENES.find((s) => s.id === "close").start - HIT) > 0.01) throw new Error("The closing card must start on the music's final hit");

export const TOTAL_SECONDS = at;
export const TOTAL_FRAMES = Math.round(at * FPS);

export const scene = (id) => SCENES.find((s) => s.id === id);

/** Music sections over the scenes (the plan the music was composed from) */
export const MUSIC = [
  { name: "Tension intro", ms: 8455 },
  { name: "Breakdown riser", ms: 3451 },
  { name: "Drop and main groove", ms: 17659 },
  { name: "Build", ms: 16056 },
  { name: "Anthem lift", ms: 7000 },
  { name: "Groove", ms: 8784 },
  { name: "Finale", ms: 6800 },
];
