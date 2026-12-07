// Instant's clock. One scene per voice line, each as long as its line plus a short tail, every cut rounded onto
// the music's beat (Mixkit "Tech House Vibes", 121.25 BPM). Two cuts are held to a whole bar: the drop, where
// "Meet Instant" lands on the track's first full bar after its intro, and the close, where the track's outro
// takes over. The music is then cut to fit (MUSIC_EDIT, scripts/edit-music.mjs): the intro starts late enough
// for its drop to hit the reveal, the groove runs under the story, and the outro's last bars end the film.
import { buildTimeline } from "../../engine/timeline.js";
import { LINES } from "./script.js";
import voice from "./vo-data.js";

export const BPM = 121.25;
export const BEAT = 60 / BPM;
export const BAR = 4 * BEAT;

/** The track (public/instant/audio/track.mp3): its first beat, its drop (bar 8) and the outro bars that end the film */
const TRACK = { first: 0.44, end: 100.4 };
const trackBar = (k) => TRACK.first + k * BAR;
const DROP_BAR = 8;
const OUTRO_BAR = 45;
/** The close: the outro's last three bars, then the final hit's ring */
const CLOSE_SECONDS = 3 * BAR + 1.3;

// Each recording has 0.4 s of air before its first word, so lines start at once and tails stay short
const START = { gap: 0.6, meet: 0.35, close: 0.3 };
const TAIL = { gap: 0.15 };

function plan(extra = {}) {
  return LINES.map((l) => ({
    id: l.id,
    lines: [[l.id, START[l.id] ?? 0.02]],
    tail: TAIL[l.id] ?? 0.12,
    ...(l.id === "close" ? { seconds: CLOSE_SECONDS } : {}),
    ...(extra[l.id] ?? {}),
  }));
}

const build = (extra) => buildTimeline({ plan: plan(extra), voice, script: LINES, beat: BEAT, offset: 0 });
const onBar = (t) => Math.ceil(t / BAR - 1e-6) * BAR;
const at = (tl, id) => tl.SCENES.find((s) => s.id === id);

// Pass 1 finds where the reveal and the close fall; pass 2 pads the scene before each onto a whole bar
const first = build();
const dropAt = onBar(at(first, "meet").start);
const gapPad = { min: dropAt - at(first, "gap").start };
const second = build({ gap: gapPad });
const closeAt = dropAt + onBar(at(second, "close").start - dropAt);
const final = build({ gap: gapPad, talk: { min: closeAt - at(second, "talk").start } });

export const { FPS, SCENES, SPOKEN, TOTAL_SECONDS, TOTAL_FRAMES, scene, beatFrame } = final;

/** Film time of the drop (the reveal) and of the close */
export const DROP = scene("meet").start;
export const CLOSE = scene("close").start;

/** Where the track starts so its drop lands on the reveal */
const SKIP = trackBar(DROP_BAR) - DROP;
export const MUSIC_EDIT = [
  { from: Math.max(0, SKIP), to: trackBar(DROP_BAR) + (CLOSE - DROP), at: Math.max(0, -SKIP) },
  { from: trackBar(OUTRO_BAR), to: TRACK.end, at: CLOSE },
];
