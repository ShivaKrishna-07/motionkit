// WAV reading and writing, and contact sheets: many frames tiled into one image, so a whole film or a reference
// video can be checked at a glance. ffmpeg itself is found and run by ffmpeg.mjs.
import fs from "node:fs";
import path from "node:path";
import sharp from "sharp";
import { root } from "./film.mjs";
import { ffmpeg } from "./ffmpeg.mjs";

export { ffmpeg };

/** Decodes any audio file to 16-bit samples at `rate` (through a WAV, which every ffmpeg build writes) */
export function readAudio(file, { rate = 44100, channels = 2 } = {}) {
  const tmp = path.join(root, "out", `decode-${process.pid}.wav`);
  fs.mkdirSync(path.dirname(tmp), { recursive: true });
  ffmpeg(["-v", "error", "-y", "-i", file, "-ac", String(channels), "-ar", String(rate), "-c:a", "pcm_s16le", tmp]);
  const wav = fs.readFileSync(tmp);
  fs.rmSync(tmp);
  const data = wav.subarray(wav.indexOf("data") + 8);
  const frames = Math.floor(data.length / (2 * channels));
  const out = Array.from({ length: channels }, () => new Float32Array(frames));
  for (let i = 0; i < frames; i++) for (let c = 0; c < channels; c++) out[c][i] = data.readInt16LE((i * channels + c) * 2) / 32768;
  return out;
}

/** Writes channels of samples as a 16-bit WAV */
export function writeWav(file, chans, rate = 44100) {
  const n = chans[0].length;
  const k = chans.length;
  const body = Buffer.alloc(n * 2 * k);
  for (let i = 0; i < n; i++) for (let c = 0; c < k; c++) body.writeInt16LE(Math.round(Math.max(-1, Math.min(1, chans[c][i])) * 32767), (i * k + c) * 2);
  const head = Buffer.alloc(44);
  head.write("RIFF", 0);
  head.writeUInt32LE(36 + body.length, 4);
  head.write("WAVEfmt ", 8);
  head.writeUInt32LE(16, 16);
  head.writeUInt16LE(1, 20);
  head.writeUInt16LE(k, 22);
  head.writeUInt32LE(rate, 24);
  head.writeUInt32LE(rate * 2 * k, 28);
  head.writeUInt16LE(2 * k, 32);
  head.writeUInt16LE(16, 34);
  head.write("data", 36);
  head.writeUInt32LE(body.length, 40);
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, Buffer.concat([head, body]));
}

/**
 * Tiles images into contact sheets of `per` each (out: "<prefix>-1.jpg"…), each tile labelled. The tile height
 * follows the first image, so vertical and square videos tile as well as wide ones.
 */
export async function contactSheets(images, prefix, { cols = 3, width = 640, per = 9 } = {}) {
  if (!images.length) return [];
  const meta = await sharp(images[0].file).metadata();
  const height = Math.round((width * meta.height) / meta.width);
  const sheets = [];
  for (let s = 0; s * per < images.length; s++) {
    const batch = images.slice(s * per, s * per + per);
    const rows = Math.ceil(batch.length / cols);
    const tiles = await Promise.all(
      batch.map(async (img, i) => {
        const tile = await sharp(img.file).resize(width, height, { fit: "cover" }).toBuffer();
        const w = 14 + img.label.length * 11;
        const label = Buffer.from(`<svg width="${w}" height="30"><rect width="${w}" height="30" fill="black" opacity="0.8"/><text x="8" y="21" font-size="18" font-family="Arial" fill="white">${img.label}</text></svg>`);
        return { input: await sharp(tile).composite([{ input: label, left: 0, top: 0 }]).toBuffer(), left: (i % cols) * (width + 6), top: Math.floor(i / cols) * (height + 6) };
      })
    );
    const file = `${prefix}-${s + 1}.jpg`;
    await sharp({ create: { width: Math.min(cols, batch.length) * (width + 6), height: rows * (height + 6), channels: 3, background: "#333" } })
      .composite(tiles)
      .jpeg({ quality: 82 })
      .toFile(file);
    sheets.push(file);
  }
  return sheets;
}
