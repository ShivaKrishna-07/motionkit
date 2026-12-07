// The film's clock and its music edit. One scene per voice line, each its line plus a short tail, every cut on the
// beat of the music (Mixkit "Close Up", 104.5 BPM; analyze-music.mjs puts its first beat at 0.48 s, but the kicks
// that open its sections hit about 0.1 s later, so the grid here starts at 0.58 s).
//
// The music is cut to the story: the track's quiet breakdown (no hats) under the hook and the pain, one silent beat,
// then its full section drops on "Meet Auto Mail"; its main groove runs under the features; its last bars play under
// the close, so the track's real ending lands on the end of the film. Every seam is on a bar line. To make that fit,
// the scene before the close is padded to a whole number of bars.
import { buildTimeline } from "../../engine/timeline.js";
import { LINES } from "./script.js";
import voice from "./vo-data.js";

export const BEAT = 60 / 104.5;
export const BAR = 4 * BEAT;
/** Where bar k starts in the track */
const bar = (k) => 0.58 + k * BAR;
/** The track's last note stops at 91.45 s; its reverb tail is gone by about 93 s */
const CLOSE_BEATS = 9;

const plan = (pad = 0) =>
  LINES.map((l) => ({
    id: l.id,
    lines: [[l.id, l.id === "hook" ? 0.3 : 0.22]],
    tail: 0.35,
    ...(l.id === "trust" && pad ? { min: pad } : {}),
    ...(l.id === "close" ? { beats: CLOSE_BEATS } : {}),
  }));

const build = (pad) => buildTimeline({ plan: plan(pad), voice, script: LINES, beat: BEAT, offset: 0 });

// First pass: natural lengths. Then pad "trust" so meet → trust is a whole number of bars.
const first = build(0);
const at = (t, id) => t.SCENES.find((s) => s.id === id);
const story = first.SCENES.filter((s) => s.id !== "hook" && s.id !== "pain" && s.id !== "close");
const storySeconds = story.reduce((a, s) => a + s.length, 0);
const storyBars = Math.ceil(storySeconds / BAR - 1e-6);
const trustLength = at(first, "trust").length + (storyBars * BAR - storySeconds);

export const { FPS, SCENES, SPOKEN, TOTAL_SECONDS, TOTAL_FRAMES, scene, beatFrame } = build(trustLength);

/** Film time of the drop (the reveal) */
export const DROP = scene("meet").start;
/** Film time the close starts, on the track's bar 38 */
export const CLOSE = scene("close").start;

// The edit: breakdown → bars 31–34 (the drop) → bars 8… (the groove) → the last bars into the ending
const pre = Math.max(1, Math.min(7, storyBars - 4 - 16));
const groove = storyBars - 4 - pre;
export const MUSIC_EDIT = [
  { from: bar(31) - DROP, to: bar(31), at: 0 },
  { from: bar(31), to: bar(35), at: DROP },
  { from: bar(8), to: bar(8 + groove), at: DROP + 4 * BAR },
  { from: bar(38 - pre), to: bar(38) + CLOSE_BEATS * BEAT + 0.2, at: DROP + (4 + groove) * BAR },
];
