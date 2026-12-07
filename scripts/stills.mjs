// Renders chosen frames of a film as PNGs and tiles them into contact sheets, so a film can be checked at a
// glance without rendering the video. Frames are numbers or seconds ("2.5s"); --every N takes one every N
// seconds through the whole film. Then where the voice leaves dead air, from the timeline. Free (local render).
// Usage: node scripts/stills.mjs <film> [frame | 2.5s …] [--every 2] [--id Composition]
//   → out/stills/<id>/f0042.png and out/<id>-sheet-1.jpg …
import fs from "node:fs";
import path from "node:path";
import { bundle } from "@remotion/bundler";
import { renderStill, selectComposition } from "@remotion/renderer";
import { args, fail, loadFilm, pacingNotes, root } from "./lib/film.mjs";
import { contactSheets } from "./lib/media.mjs";

const { plain, flags } = args();
const film = await loadFilm(plain[0]);
const id = flags.id ?? film.id;

const serveUrl = await bundle({ entryPoint: path.join(root, "src", "index.ts") });
const composition = await selectComposition({ serveUrl, id });
const { fps, durationInFrames } = composition;

let frames = plain.slice(1).map((a) => (a.endsWith("s") ? Math.round(parseFloat(a) * fps) : Number(a)));
if (flags.every) {
  const step = Math.max(1, Math.round(Number(flags.every) * fps));
  for (let f = Math.round(step / 2); f < durationInFrames; f += step) frames.push(f);
}
if (!frames.length) fail("Name frames (42, 2.5s…) or pass --every <seconds>");
const bad = frames.filter((f) => !Number.isInteger(f) || f < 0 || f >= durationInFrames);
if (bad.length) fail(`${id} has frames 0–${durationInFrames - 1} (${(durationInFrames / fps).toFixed(1)} s); these aren't in it: ${bad.join(", ")}`);
frames = [...new Set(frames)].sort((a, b) => a - b);

const dir = path.join(root, "out", "stills", id);
fs.mkdirSync(dir, { recursive: true });
const images = [];
for (const frame of frames) {
  const file = path.join(dir, `f${String(frame).padStart(4, "0")}.png`);
  await renderStill({ composition, serveUrl, frame, output: file, imageFormat: "png" });
  images.push({ file, label: `${frame} · ${(frame / fps).toFixed(1)}s` });
  process.stdout.write(`${frame} `);
}
const sheets = await contactSheets(images, path.join(root, "out", `${id}-sheet`), { cols: composition.height > composition.width ? 4 : 3, width: composition.height > composition.width ? 360 : 640 });
console.log(`\n${sheets.map((s) => path.relative(root, s)).join("\n")}`);

// Pacing from the timeline (estimated until the voice is recorded), so a script too short for the film shows up
// before anything is rendered
const pace = film.timeline ? pacingNotes(film.timeline, { music: film.hasMusic }) : [];
if (pace.length) {
  console.log("\nPacing (craft.md → Pacing):");
  for (const n of pace) console.log(`- ${n}`);
}
