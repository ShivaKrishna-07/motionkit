// Measures a film's music (or any audio file): the tempo, the beat times and the loudness every second, saved
// as beats.json beside the file, so cuts and hits can land on the beat. Free (Remotion's ffmpeg, our maths).
// Usage: node scripts/analyze-music.mjs <film | file>
import fs from "node:fs";
import path from "node:path";
import { args, fail, loadFilm } from "./lib/film.mjs";
import { readAudio } from "./lib/media.mjs";

const { plain } = args();
const target = plain[0];
const file = target && fs.existsSync(target) && fs.statSync(target).isFile() ? path.resolve(target) : (await loadFilm(target)).musicFile;
if (!fs.existsSync(file)) fail(`No music at ${file}. Compose it (scripts/music.mjs) or save a track there.`);

const RATE = 11025;
const [samples] = readAudio(file, { rate: RATE, channels: 1 });

// Loudness (RMS, dB) every 0.25 s
const step = Math.floor(RATE / 4);
const loud = [];
for (let i = 0; i + step <= samples.length; i += step) {
  let s = 0;
  for (let j = i; j < i + step; j++) s += samples[j] * samples[j];
  loud.push(20 * Math.log10(Math.sqrt(s / step) + 1e-9));
}

// Onset strength from energy rises in 10 ms frames, then the tempo by autocorrelation (80–160 BPM)
const hop = Math.round(RATE / 100);
const energy = [];
for (let i = 0; i + hop <= samples.length; i += hop) {
  let s = 0;
  for (let j = i; j < i + hop; j++) s += samples[j] * samples[j];
  energy.push(Math.log(1e-6 + s));
}
const onset = energy.map((e, i) => Math.max(0, e - (energy[i - 1] ?? e)));
let best = { bpm: 0, score: -1 };
for (let bpm = 80; bpm <= 160; bpm += 0.25) {
  const lag = (60 / bpm) * 100;
  let score = 0;
  for (let i = 0; i + lag < onset.length; i++) score += onset[i] * onset[Math.round(i + lag)];
  if (score > best.score) best = { bpm, score };
}
// Phase: the grid offset that lines up with the most onset strength
const period = (60 / best.bpm) * 100;
let phase = { offset: 0, score: -1 };
for (let off = 0; off < period; off++) {
  let score = 0;
  for (let t = off; t < onset.length; t += period) score += onset[Math.round(t)] ?? 0;
  if (score > phase.score) phase = { offset: off, score };
}
const beats = [];
for (let t = phase.offset; t < onset.length; t += period) beats.push(+(t / 100).toFixed(3));

const out = path.join(path.dirname(file), "beats.json");
fs.writeFileSync(out, JSON.stringify({ bpm: best.bpm, first: beats[0], beats }));
console.log(`tempo ${best.bpm} BPM, first beat ${beats[0]} s, ${beats.length} beats → ${out}`);
console.log(`In the timeline: beat: 60 / ${best.bpm}, offset: ${beats[0]}`);
console.log("Loudness by second (dB); a jump up is a drop or a hit:");
for (let s = 0; s < loud.length / 4; s++) {
  const v = Math.max(...loud.slice(s * 4, s * 4 + 4));
  console.log(`${String(s).padStart(3)}s ${v.toFixed(0).padStart(4)} ${"#".repeat(Math.max(0, Math.round((v + 45) / 1.5)))}`);
}
