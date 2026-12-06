// Turns a finished video into the files it's used as: a small MP4 for websites, WebM or AV1 (smaller again), a
// GIF or animated WebP (for READMEs, docs and email), a poster frame, or ProRes (to finish in Premiere, Final Cut
// or DaVinci). Free. Files are saved next to the video.
// Usage: node scripts/export.mjs <film or video> [--web] [--webm] [--av1] [--gif] [--webp] [--poster 2.5] [--prores]
//          [--width 1280] [--from 0 --to 6] [--fps 15]
//   no format flags: --web and --poster
//   a film (showcase, prodo/v2) means its finished file in renders/
import fs from "node:fs";
import path from "node:path";
import { args, fail, loadFilm, root } from "./lib/film.mjs";
import { ffmpeg, needFull, probe } from "./lib/ffmpeg.mjs";

const { plain, flags } = args();
if (!plain[0]) fail("Give a film or a video file: node scripts/export.mjs showcase --gif");
const isFilm = fs.existsSync(path.join(root, "src", "projects", plain[0], "settings.js"));
const input = isFilm ? path.join(root, "renders", (await loadFilm(plain[0])).output) : path.resolve(plain[0]);
if (!fs.existsSync(input)) fail(`No video at ${path.relative(root, input)}${isFilm ? ` (render the film first: node scripts/render.mjs ${plain[0]})` : ""}`);
needFull("Exporting");
const info = probe(input);
const base = input.replace(/\.\w+$/, "");
const span = [...(flags.from !== undefined ? ["-ss", String(flags.from)] : []), ...(flags.to !== undefined ? ["-to", String(flags.to)] : [])];
const width = flags.width ? Number(flags.width) : null;
const scale = (w) => (w ? `scale=${w}:-2:flags=lanczos` : null);
const chosen = ["web", "webm", "av1", "gif", "webp", "poster", "prores"].filter((k) => flags[k] !== undefined);
const todo = chosen.length ? chosen : ["web", "poster"];

const made = [];
const run = (file, argv) => {
  ffmpeg(["-v", "error", "-y", ...span, "-i", input, ...argv, file]);
  made.push(file);
};
const vf = (...filters) => {
  const list = filters.filter(Boolean);
  return list.length ? ["-vf", list.join(",")] : [];
};

for (const kind of todo) {
  console.log(`${kind}…`);
  if (kind === "web") run(`${base}-web.mp4`, [...vf(scale(width)), "-c:v", "libx264", "-preset", "slow", "-crf", "23", "-profile:v", "high", "-pix_fmt", "yuv420p", "-movflags", "+faststart", "-c:a", "aac", "-b:a", "128k"]);
  if (kind === "webm") run(`${base}.webm`, [...vf(scale(width)), "-c:v", "libvpx-vp9", "-crf", "33", "-b:v", "0", "-row-mt", "1", "-deadline", "good", "-cpu-used", "2", "-c:a", "libopus", "-b:a", "96k"]);
  if (kind === "av1") run(`${base}-av1.mp4`, [...vf(scale(width)), "-c:v", "libsvtav1", "-crf", "35", "-preset", "6", "-pix_fmt", "yuv420p", "-movflags", "+faststart", "-c:a", "aac", "-b:a", "128k"]);
  if (kind === "gif" || kind === "webp") {
    const gifFps = Number(flags.fps ?? 15);
    const w = width ?? Math.min(720, info.video.width);
    // GIF: one palette made for this video, so colours stay true with only 256 of them
    if (kind === "gif") run(`${base}.gif`, ["-filter_complex", `fps=${gifFps},scale=${w}:-1:flags=lanczos,split[a][b];[a]palettegen=stats_mode=diff[p];[b][p]paletteuse=dither=bayer:bayer_scale=4:diff_mode=rectangle`, "-loop", "0"]);
    else run(`${base}.webp`, [...vf(`fps=${gifFps}`, scale(w)), "-c:v", "libwebp", "-quality", "72", "-compression_level", "5", "-loop", "0", "-an"]);
  }
  if (kind === "poster") {
    const at = flags.poster === undefined || flags.poster === true ? Math.min(2, info.duration / 2) : Number(flags.poster);
    ffmpeg(["-v", "error", "-y", "-ss", String(at), "-i", input, "-frames:v", "1", ...vf(scale(width)), "-q:v", "2", `${base}-poster.jpg`]);
    made.push(`${base}-poster.jpg`);
  }
  if (kind === "prores") run(`${base}.mov`, [...vf(scale(width)), "-c:v", "prores_ks", "-profile:v", "3", "-pix_fmt", "yuv422p10le", "-c:a", "pcm_s16le"]);
}

const mb = (f) => (fs.statSync(f).size / 1e6).toFixed(1);
console.log(`\n${path.relative(root, input)} (${mb(input)} MB):`);
for (const f of made) console.log(`  ${path.relative(root, f)}  ${mb(f)} MB`);
