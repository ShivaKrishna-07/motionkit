// The film's clock. One scene per voice line, each as long as its line plus a short tail, every cut on the
// music's beat. The music (Mixkit "Motivating Mornings", public/prep/audio/track.mp3) is placed so its drop lands
// on "Meet Prep", and cut once, from the end of one 8-bar phrase to the start of a later one, so its final hit
// lands on the closing logo. Re-recording the voice keeps all of it in sync: the edit is worked out from the scenes.
import { buildTimeline } from "../../engine/timeline.js";
import { LINES } from "./script.js";
import voice from "./vo-data.js";

/** The track's beat: its 8-bar phrases repeat every 15.873 s (waveform correlation), so 120.99 BPM */
export const BEAT = 0.49591;
/**
 * Landmarks in track.mp3 (seconds): the drop's downbeat, the final hit (160 beats, 5 phrases, after the drop) and
 * the file's end. Its phrases are 32 beats long and the groove changes at the end of the second one.
 */
export const TRACK = { drop: 11.9, hit: 91.246, hitBeats: 160, phrase: 32, end: 95.0 };

const START = { hook: 0.3, meet: 0.45, close: 0.4 };
const base = LINES.map((l) => ({
  id: l.id,
  lines: [[l.id, START[l.id] ?? 0.15]],
  tail: l.id === "close" ? 1.8 : 0.3,
  ...(l.id === "close" ? { min: 3.9 } : {}),
}));

// First pass: how many beats from the drop to the close. The music can lose whole phrases (or, failing a small
// enough pad, whole bars), so the scene before the close is padded up to the nearest length that allows it.
const first = buildTimeline({ plan: base, voice, script: LINES, beat: BEAT, offset: 0 });
const between = Math.round((first.scene("close").start - first.scene("meet").start) / BEAT);
const padTo = (unit) => (((TRACK.hitBeats - between) % unit) + unit) % unit;
const pad = [TRACK.phrase, 16, 4].map(padTo).find((p) => p <= 4) ?? padTo(4);
const plan = base.map((s) => (s.id === "prof" ? { ...s, beats: Math.round(first.scene("prof").length / BEAT) + pad } : s));

export const { FPS, SCENES, SPOKEN, TOTAL_SECONDS, TOTAL_FRAMES, scene, beatFrame } = buildTimeline({ plan, voice, script: LINES, beat: BEAT, offset: 0 });

/** Film time of the music's drop (the logo's hit) and of its final hit (the closing logo) */
export const DROP = scene("meet").start;
export const HIT = scene("close").start;

// The edit: the track starts so its drop meets DROP and plays two phrases, then jumps (whole phrases later) to the
// phrase that builds into its final hit
const S0 = TRACK.drop - DROP;
const removed = TRACK.hitBeats - Math.round((HIT - DROP) / BEAT);
const JUMP_FROM = 2 * TRACK.phrase;
const seamA = TRACK.drop + JUMP_FROM * BEAT - 0.01;
const seamB = TRACK.drop + (JUMP_FROM + removed) * BEAT - 0.01;
export const MUSIC_EDIT = [
  { from: Math.max(0, S0), to: seamA, at: Math.max(0, -S0) },
  { from: seamB, to: TRACK.end, at: seamA - S0 },
];
