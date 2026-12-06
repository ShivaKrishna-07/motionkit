// Cuts a film's music to its timeline (MUSIC_EDIT in its timeline.js: pieces of the file and where each plays):
// sample-accurate, with 12 ms equal-power crossfades at the seams, written to <audio>/music-edit.wav. Use it to
// repeat or remove whole bars so the music's hits land on the film's cuts. Free.
// Usage: node scripts/edit-music.mjs <film>
import fs from "node:fs";
import path from "node:path";
import { args, fail, loadFilm, root } from "./lib/film.mjs";
import { readAudio, writeWav } from "./lib/media.mjs";

const film = await loadFilm(args().plain[0]);
const { MUSIC_EDIT, TOTAL_SECONDS } = film.timeline ?? {};
if (!MUSIC_EDIT) fail(`src/projects/${film.name}/timeline.js exports no MUSIC_EDIT ([{ from, to, at }] in seconds)`);
if (!fs.existsSync(film.musicFile)) fail(`No music at ${film.musicFile}`);

const RATE = 44100;
const src = readAudio(film.musicFile, { rate: RATE, channels: 2 });
const frames = src[0].length;
const total = Math.ceil(TOTAL_SECONDS * RATE);
const out = [new Float32Array(total), new Float32Array(total)];
// Long enough to hide the click, short enough to keep the beat tight
const FADE = Math.round(0.012 * RATE);
for (const piece of MUSIC_EDIT) {
  const from = Math.round(piece.from * RATE);
  const to = Math.min(frames, Math.round(piece.to * RATE));
  const at = Math.round(piece.at * RATE);
  for (let i = -FADE; i < to - from + FADE; i++) {
    const s = from + i;
    const d = at + i;
    if (s < 0 || s >= frames || d < 0 || d >= total) continue;
    // Fade in before the piece starts and out after it ends, overlapping its neighbours
    let g = 1;
    if (i < FADE) g = Math.sin(((i + FADE) / (2 * FADE)) * (Math.PI / 2));
    if (i > to - from - FADE) g = Math.min(g, Math.cos(((i - (to - from - FADE)) / (2 * FADE)) * (Math.PI / 2)));
    out[0][d] += src[0][s] * g;
    out[1][d] += src[1][s] * g;
  }
}
const file = path.join(film.audioDir, "music-edit.wav");
writeWav(file, out, RATE);
console.log(`${path.relative(root, file)}: ${TOTAL_SECONDS.toFixed(2)} s from ${MUSIC_EDIT.length} pieces`);
