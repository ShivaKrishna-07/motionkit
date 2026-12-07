// Finishes a render: two-pass loudness normalisation to -14 LUFS (the streaming level, true peak -1.5 dB) with
// the picture copied untouched, saved in renders/; a review sheet (a frame every second); then what a viewer would
// feel is wrong: a poor first frame, near-empty frames, stretches where nothing new appears, dead air in the voice,
// silence between lines, and any sound effect that jumps over a word. Free.
// Usage: node scripts/finish.mjs <film> [--id Composition] [--name file.mp4]
import fs from "node:fs";
import path from "node:path";
import { args, fail, loadFilm, pacingNotes, root, spokenLines } from "./lib/film.mjs";
import { contactSheets, ffmpeg, readAudio } from "./lib/media.mjs";
import { pictureNotes } from "./lib/picture.mjs";

const { plain, flags } = args();
const film = await loadFilm(plain[0]);
const id = flags.id ?? film.id;
const input = path.join(root, "out", `${id}.mp4`);
if (!fs.existsSync(input)) fail(`No render at out/${id}.mp4. Run: node scripts/render.mjs ${film.name}${id !== film.id ? ` --id ${id}` : ""}`);
const output = path.join(root, "renders", flags.name ?? (id === film.id ? film.output : `${id}.mp4`));
fs.mkdirSync(path.dirname(output), { recursive: true });

// 1. Measure. A film with no sound at all is copied as it is
const target = "I=-14:TP=-1.5:LRA=11";
const probe = ffmpeg(["-i", input, "-vn", "-af", `loudnorm=${target}:print_format=json`, "-f", "null", "-"], { check: false });
const json = probe.stderr.lastIndexOf("{") >= 0 ? probe.stderr.slice(probe.stderr.lastIndexOf("{"), probe.stderr.lastIndexOf("}") + 1) : null;
const m = json ? JSON.parse(json) : null;
if (!m || m.input_i === "-inf") {
  fs.copyFileSync(input, output);
  console.log(`no sound to level; copied to ${path.relative(root, output)}`);
} else {
  console.log(`measured: ${m.input_i} LUFS, true peak ${m.input_tp} dB, range ${m.input_lra} LU`);
  // 2. Apply, picture untouched
  ffmpeg([
    "-v", "error", "-y", "-i", input,
    "-af", `loudnorm=${target}:measured_I=${m.input_i}:measured_TP=${m.input_tp}:measured_LRA=${m.input_lra}:measured_thresh=${m.input_thresh}:offset=${m.target_offset}:linear=true`,
    "-ar", "48000", "-c:v", "copy", "-c:a", "aac", "-b:a", "320k", "-movflags", "+faststart", output,
  ]);
  console.log(`saved ${path.relative(root, output)} (${(fs.statSync(output).size / 1e6).toFixed(1)} MB)`);
}

// 3. Review sheet: a frame every second, so a scene that holds too long shows as a run of the same frame
const review = path.join(root, "out", "review", id);
fs.rmSync(review, { recursive: true, force: true });
fs.mkdirSync(review, { recursive: true });
// Remotion's slim ffmpeg has no fps filter; -r on the output samples the frames
ffmpeg(["-v", "error", "-i", output, "-vf", "scale=480:-2", "-r", "1", "-q:v", "4", path.join(review, "r%03d.jpg")]);
const shots = fs.readdirSync(review).filter((f) => f.endsWith(".jpg")).sort();
const sheets = await contactSheets(shots.map((f, i) => ({ file: path.join(review, f), label: `${i}s` })), path.join(root, "out", `${id}-review`), { cols: 6, width: 320, per: 60 });
console.log(`review: ${sheets.map((s) => path.relative(root, s)).join(", ")}`);

// 4. The picture and the pacing
const notes = [...pictureNotes(output), ...pacingNotes(film.timeline, { music: film.hasMusic })];
const report = () => {
  if (!notes.length) return console.log("\nNothing to fix in pacing, picture or sound.");
  console.log("\nTo fix before it's done (craft.md → Pacing):");
  for (const n of notes) console.log(`- ${n}`);
};

// 5. Voice over music: loudness while the voice speaks against the gaps, and per line whether anything jumped over it
const spoken = spokenLines(film.timeline).filter((l) => !l.estimated);
if (!m || !spoken.length) {
  report();
  process.exit(0);
}
const RATE = 11025;
const [pcm] = readAudio(output, { rate: RATE, channels: 1 });
const rms = (a, b) => {
  let s = 0;
  let n = 0;
  for (let i = Math.floor(a * RATE); i < Math.floor(b * RATE) && i < pcm.length; i++) (s += pcm[i] * pcm[i]), n++;
  return 20 * Math.log10(Math.sqrt(s / Math.max(1, n)) + 1e-9);
};
const spans = spoken.map((l) => [l.start, l.end]);
const gaps = spans.slice(1).map(([a], i) => [spans[i][1] + 0.3, a - 0.3]).filter(([a, b]) => b - a > 0.4);
const avg = (list) => list.reduce((t, [a, b]) => t + rms(a, b), 0) / Math.max(1, list.length);
console.log(`while the voice speaks: ${avg(spans).toFixed(1)} dB · between lines: ${gaps.length ? avg(gaps).toFixed(1) + " dB" : "no gaps"}`);
// Below about -60 dB nothing is playing at all: every pause is a dropout to the ear
if (gaps.length && avg(gaps) < -60) notes.push(`nothing plays between the lines (${avg(gaps).toFixed(0)} dB): add music (node scripts/bed.mjs ${film.name} is free) or close the gaps`);
const win = (t) => {
  let sum = 0;
  const a = Math.floor(t * RATE);
  for (let i = a; i < a + 551 && i < pcm.length; i++) sum += pcm[i] * pcm[i];
  return 10 * Math.log10(sum / 551 + 1e-12);
};
for (const l of spoken) {
  const vals = [];
  for (let t = l.start; t < l.end - 0.05; t += 0.025) vals.push(win(t));
  vals.sort((a, b) => a - b);
  const peaks = vals[Math.floor(0.9 * (vals.length - 1))];
  const loudest = vals[vals.length - 1];
  // More than ~4 dB over the voice's own peaks means something (usually a sound effect) covered a word
  console.log(`${l.id.padEnd(12)} voice ${peaks.toFixed(1)} dB · loudest ${loudest.toFixed(1)} (${(loudest - peaks).toFixed(1)} over)${loudest - peaks > 4 ? "  ← something covers the voice here" : ""}`);
}
report();
