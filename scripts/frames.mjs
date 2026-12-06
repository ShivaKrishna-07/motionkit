// Studies a reference video (one you'd like to match): where it cuts and how long its shots last, and a frame
// every N seconds tiled into contact sheets with timestamps, so its pacing, layouts, type and transitions can
// be looked at and matched. Free.
// Usage: node scripts/frames.mjs <video> [--every 1] [--from 0] [--to <seconds>]
//   → out/reference/<name>-1.jpg …
import fs from "node:fs";
import path from "node:path";
import sharp from "sharp";
import { args, fail, root } from "./lib/film.mjs";
import { contactSheets, ffmpeg } from "./lib/media.mjs";

const { plain, flags } = args();
const video = plain[0] && path.resolve(plain[0]);
if (!video || !fs.existsSync(video)) fail("Give the path of a video file to study");
const every = Number(flags.every ?? 1);
const from = Number(flags.from ?? 0);
const span = flags.to !== undefined ? ["-t", String(Number(flags.to) - from)] : [];
const name = path.basename(video, path.extname(video)).replace(/[^\w-]+/g, "-");
const dir = path.join(root, "out", "reference", name);
fs.rmSync(dir, { recursive: true, force: true });
fs.mkdirSync(path.join(dir, "probe"), { recursive: true });

// Cuts: tiny frames ten times a second; a frame far from the one before it (and from its own neighbours'
// usual change) is a cut. Done here because Remotion's slim ffmpeg has no scene filter.
const RATE = 10;
ffmpeg(["-v", "error", "-ss", String(from), ...span, "-i", video, "-vf", "scale=64:36", "-r", String(RATE), "-q:v", "5", path.join(dir, "probe", "p%05d.jpg")]);
const probes = fs.readdirSync(path.join(dir, "probe")).sort();
const pixels = await Promise.all(probes.map((f) => sharp(path.join(dir, "probe", f)).greyscale().raw().toBuffer()));
const change = pixels.map((p, i) => {
  if (!i) return 0;
  let d = 0;
  for (let k = 0; k < p.length; k++) d += Math.abs(p[k] - pixels[i - 1][k]);
  return d / p.length;
});
const cuts = [];
change.forEach((c, i) => {
  const near = change.slice(Math.max(1, i - 5), i).concat(change.slice(i + 1, i + 6));
  const usual = near.length ? near.reduce((a, b) => a + b, 0) / near.length : 0;
  if (c > 18 && c > usual * 2.5 && (!cuts.length || i / RATE - cuts[cuts.length - 1] > 0.3)) cuts.push(from + i / RATE);
});
fs.rmSync(path.join(dir, "probe"), { recursive: true });
const length = probes.length / RATE;
const bounds = [from, ...cuts, from + length];
const shots = bounds.slice(1).map((t, i) => t - bounds[i]);
console.log(`${length.toFixed(1)} s, ${cuts.length} cuts: a shot every ${(length / shots.length).toFixed(2)} s on average (shortest ${Math.min(...shots).toFixed(2)} s, longest ${Math.max(...shots).toFixed(2)} s)`);
if (cuts.length) console.log(`cuts at: ${cuts.map((t) => t.toFixed(1)).join(", ")}`);

// Contact sheets of a frame every N seconds
ffmpeg(["-v", "error", "-ss", String(from), ...span, "-i", video, "-vf", "scale=640:-2", "-r", String(1 / every), "-q:v", "3", path.join(dir, "r%04d.jpg")]);
const files = fs.readdirSync(dir).filter((f) => f.endsWith(".jpg")).sort();
const sheets = await contactSheets(files.map((f, i) => ({ file: path.join(dir, f), label: `${(from + i * every).toFixed(1)}s` })), path.join(root, "out", "reference", name), { cols: 4, width: 480, per: 16 });
console.log(sheets.map((s) => path.relative(root, s)).join("\n"));
