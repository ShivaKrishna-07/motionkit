// The clock every film shares. A film's plan says which voice lines play in each scene; the voice recording
// (or, before it exists, an estimate) says how long they take; an optional beat grid rounds every cut onto the
// beat. Plain JS, so the Node scripts (voice, music edit, stills, finish) read the same timeline as the video.

export const FPS = 30;

/** A brisk narrator: about 0.36 s per average word, plus a pause after punctuation */
const WORD = 0.36;
const PAUSE = { ",": 0.18, ".": 0.32, "?": 0.32, "!": 0.32, ":": 0.22, ";": 0.22, "…": 0.4 };

/**
 * Timings for a line that has no recording yet, so a film can be timed and previewed before any voice is
 * paid for. Longer words take longer. Marked `estimated`; the recording replaces it.
 */
export function estimate(text) {
  let t = 0;
  const words = text
    .split(/\s+/)
    .filter(Boolean)
    .map((word) => {
      const letters = word.replace(/[^\p{L}\p{N}]/gu, "").length;
      const start = t;
      const end = start + WORD * Math.max(0.6, Math.min(1.8, letters / 5));
      t = end + (PAUSE[word.at(-1)] ?? 0.04);
      return { word, start: +start.toFixed(3), end: +end.toFixed(3) };
    });
  return { duration: words.length ? words[words.length - 1].end : 0, words, estimated: true };
}

/**
 * Builds a film's timeline.
 *
 * plan: one entry per scene, in order:
 *   { id, lines: [[lineId, start]] }        a voice line starting `start` seconds into the scene
 *   { id, lines: [[lineId, "after", gap]] } starting `gap` seconds after the line before it ends
 *   length, first match wins:
 *     seconds: n   a fixed length
 *     beats: n     a fixed number of beats (needs `beat`)
 *     otherwise    the voice decides: last word + tail (default 0.6 s), and at least `min` seconds
 *   With a beat grid every scene's end rounds up onto the next beat, so every cut lands on the beat.
 * voice:  vo-data.js (written by scripts/voice.mjs): { [lineId]: { duration, words } }
 * script: the film's LINES, so lines not recorded yet can be estimated
 * beat:   seconds per beat (60 / BPM), or null for no grid; offset: film time of the first beat
 */
export function buildTimeline({ plan, voice = {}, script = [], beat = null, offset = 0 }) {
  const text = Object.fromEntries(script.map((l) => [l.id, l.text]));
  const timing = (id) => {
    if (voice[id]) return { ...voice[id], estimated: false };
    if (text[id] === undefined) throw new Error(`Voice line "${id}" is in the plan but not in the script`);
    return estimate(text[id]);
  };

  let at = 0;
  const SCENES = plan.map((s) => {
    const lines = [];
    for (const [id, a, gap = 0] of s.lines ?? []) {
      const t = timing(id);
      const start = a === "after" ? (lines.length ? lines[lines.length - 1].end : 0) + gap : a;
      lines.push({ id, start, end: start + t.duration, estimated: t.estimated, words: t.words.map((w) => ({ word: w.word, start: start + w.start, end: start + w.end })) });
    }
    const spoken = lines.length ? Math.max(...lines.map((l) => l.end)) : 0;
    let length;
    if (s.seconds !== undefined) length = s.seconds;
    else if (s.beats !== undefined) {
      if (!beat) throw new Error(`Scene "${s.id}" is set in beats but the film has no beat grid`);
      length = s.beats * beat;
    } else length = Math.max(spoken + (s.tail ?? 0.6), s.min ?? 0);

    let end = at + length;
    // Onto the next beat line (a hair of tolerance, so a scene already on the beat stays there)
    if (beat && s.beats === undefined) end = offset + Math.ceil((end - offset) / beat - 1e-6) * beat;
    if (spoken > end - at + 1e-6) throw new Error(`Scene "${s.id}" is ${(end - at).toFixed(2)} s but its voice runs ${spoken.toFixed(2)} s`);
    // Frames from the absolute start and end, so rounding never leaves a gap between scenes
    const from = Math.round(at * FPS);
    const scene = { id: s.id, start: at, length: end - at, lines, from, frames: Math.round(end * FPS) - from };
    at = end;
    return scene;
  });

  /** Every voice line in film seconds, with its words in film seconds */
  const SPOKEN = SCENES.flatMap((s) =>
    s.lines.map((l) => ({ id: l.id, start: s.start + l.start, end: s.start + l.end, estimated: l.estimated, words: l.words.map((w) => ({ word: w.word, start: s.start + w.start, end: s.start + w.end })) }))
  );

  return {
    FPS,
    SCENES,
    SPOKEN,
    TOTAL_SECONDS: at,
    TOTAL_FRAMES: Math.round(at * FPS),
    scene: (id) => {
      const s = SCENES.find((x) => x.id === id);
      if (!s) throw new Error(`No scene "${id}" in the timeline`);
      return s;
    },
    /** Film frame of beat k (needs a beat grid) */
    beatFrame: (k) => Math.round((offset + k * (beat ?? 0)) * FPS),
  };
}

/**
 * Captions for footage: a transcript (<clip>.words.json from scripts/transcribe.mjs or footage.mjs --transcribe)
 * as voice lines in film seconds, for <Captions spoken={…}>. A line breaks after a sentence or a pause.
 * at: film second where the clip starts playing; from: the clip second it starts from (if trimmed in the film)
 */
export function transcriptLines(transcript, { at = 0, from = 0, pause = 0.6 } = {}) {
  const words = (transcript.words ?? transcript).filter((w) => w.end > from).map((w) => ({ word: w.word, start: at + w.start - from, end: at + w.end - from }));
  const lines = [];
  let cur = [];
  words.forEach((w, i) => {
    cur.push(w);
    const next = words[i + 1];
    if (!next || /[.!?]$/.test(w.word) || next.start - w.end > pause) {
      lines.push({ id: `t${lines.length + 1}`, start: cur[0].start, end: cur[cur.length - 1].end, estimated: false, words: cur });
      cur = [];
    }
  });
  return lines;
}
