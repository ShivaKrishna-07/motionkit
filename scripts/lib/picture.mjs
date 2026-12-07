// Reads a rendered film's picture the way a viewer feels it: where nothing new happens for seconds, and where the
// frame is close to empty. Frames are shrunk to 64×36 grey blocks (grain and the backdrop's dot grid average out)
// and each block is compared with the blocks around it, so the backdrop's slowly drifting lights cancel and only
// drawn things count. Tuned on real films: idle drift measures under 1.5, a new card or headline 3 to 10.
import fs from "node:fs";
import path from "node:path";
import { root } from "./film.mjs";
import { ffmpeg } from "./ffmpeg.mjs";

const W = 64;
const H = 36;
const FPS = 5;
/** Change against the stretch's first frame that counts as something new on screen */
const NEW = 2;
const R = 5;

/** Each block minus the average of the blocks around it */
function detailMap(frame) {
  const out = new Float32Array(W * H);
  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      let sum = 0;
      let n = 0;
      for (let j = Math.max(0, y - R); j <= Math.min(H - 1, y + R); j++) for (let i = Math.max(0, x - R); i <= Math.min(W - 1, x + R); i++) (sum += frame[j * W + i]), n++;
      out[y * W + x] = frame[y * W + x] - sum / n;
    }
  }
  return out;
}

const mean = (a) => a.reduce((s, v) => s + Math.abs(v), 0) / a.length;
const change = (a, b) => {
  let s = 0;
  for (let i = 0; i < a.length; i++) s += Math.abs(a[i] - b[i]);
  return s / a.length;
};
const span = (a, b) => `${(a / FPS).toFixed(1)}–${(b / FPS).toFixed(1)} s`;

/**
 * Notes on a video's picture: a nearly empty first frame (a poor thumbnail), stretches of 0.6 s or more that are
 * close to empty, and stretches of 3 s or more where nothing new appears (3.5 s for the end card).
 */
export function pictureNotes(file) {
  const raw = path.join(root, "out", `picture-${process.pid}.raw`);
  fs.mkdirSync(path.dirname(raw), { recursive: true });
  ffmpeg(["-v", "error", "-y", "-i", file, "-vf", `scale=${W}:${H}:flags=area,format=gray`, "-r", String(FPS), "-f", "rawvideo", raw]);
  const buf = fs.readFileSync(raw);
  fs.rmSync(raw);
  const count = Math.floor(buf.length / (W * H));
  if (count < FPS) return [];
  const maps = Array.from({ length: count }, (_, k) => detailMap(buf.subarray(k * W * H, (k + 1) * W * H)));
  const detail = maps.map(mean);
  const notes = [];

  // Empty: far less drawn on it than the film's typical frame
  const typical = [...detail].sort((a, b) => a - b)[Math.floor(count / 2)];
  const empty = detail.map((d) => d < typical * 0.25);
  if (empty[0]) notes.push("the first frame is nearly empty, so it makes a poor thumbnail: have the hook's main element on screen from frame 0");
  for (let k = 0; k < count; ) {
    if (!empty[k]) {
      k++;
      continue;
    }
    let e = k;
    while (e < count && empty[e]) e++;
    if (k > 0 && e - k >= 3) notes.push(`nearly empty frame ${span(k, e)}: the scene starts before anything is on screen, or a transition lingers`);
    k = e;
  }

  // Still: nothing new against the stretch's first frame
  for (let a = 0, k = 1; k <= count; k++) {
    if (k < count && change(maps[k], maps[a]) < NEW) continue;
    const seconds = (k - a) / FPS;
    if (seconds >= (k === count ? 3.5 : 3)) notes.push(`nothing new on screen for ${seconds.toFixed(1)} s (${span(a, k)})${k === count ? ", at the end" : ""}`);
    a = k;
  }
  return notes;
}
