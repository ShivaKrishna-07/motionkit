// Speech to words with times, on this computer and free: whisper.cpp (installed into .cache/ by npm run setup).
// It gives Kokoro and your own recordings the same word timings ElevenLabs returns, and transcribes footage for
// captions. When the words are known (a script line), the heard words are lined up with them, so the script's
// spelling and punctuation are kept and only the times come from the audio.
import fs from "node:fs";
import path from "node:path";
import { downloadWhisperModel, installWhisperCpp, transcribe } from "@remotion/install-whisper-cpp";
import { fail, root, setting } from "./film.mjs";
import { ffmpeg } from "./ffmpeg.mjs";

/** The release Remotion ships prebuilt for Windows; on macOS and Linux it's built from source (needs git and make) */
export const WHISPER_VERSION = "1.5.5";
export const WHISPER_DIR = path.join(root, ".cache", "whisper.cpp");
/** small.en: good English at a fair size (466 MB). For other languages use a multilingual one (small, medium) */
export const DEFAULT_MODEL = setting("WHISPER_MODEL") ?? "small.en";

const modelFile = (model) => path.join(WHISPER_DIR, `ggml-${model}.bin`);
const binary = () => path.join(WHISPER_DIR, process.platform === "win32" ? "main.exe" : "main");

export const whisperReady = (model = DEFAULT_MODEL) => fs.existsSync(binary()) && fs.existsSync(modelFile(model));

export async function installWhisper(model = DEFAULT_MODEL) {
  await installWhisperCpp({ to: WHISPER_DIR, version: WHISPER_VERSION, printOutput: false });
  const { alreadyExisted } = await downloadWhisperModel({ model, folder: WHISPER_DIR, printOutput: true });
  return { alreadyExisted };
}

/**
 * The words heard in an audio or video file, each with its start and end in seconds. Whisper's tokens are pieces
 * of words; a token that doesn't start with a space continues the word before it.
 */
export async function hear(file, { model = DEFAULT_MODEL, language = model.endsWith(".en") ? "en" : null } = {}) {
  if (!whisperReady(model)) fail(`whisper.cpp or its ${model} model isn't installed. Run: npm run setup${model === DEFAULT_MODEL ? "" : ` -- --model ${model}`}`);
  const wav = path.join(root, "out", `hear-${process.pid}.wav`);
  fs.mkdirSync(path.dirname(wav), { recursive: true });
  ffmpeg(["-v", "error", "-y", "-i", file, "-vn", "-ac", "1", "-ar", "16000", "-c:a", "pcm_s16le", wav]);
  let json;
  try {
    json = await transcribe({ inputPath: wav, whisperPath: WHISPER_DIR, whisperCppVersion: WHISPER_VERSION, model, tokenLevelTimestamps: true, language, printOutput: false });
  } finally {
    fs.rmSync(wav, { force: true });
  }
  const words = [];
  for (const item of json.transcription) {
    for (const tok of item.tokens) {
      // Special tokens: [_BEG_], [_TT_123]…
      if (tok.text.startsWith("[_") || !tok.text.trim()) continue;
      const at = tok.t_dtw >= 0 ? tok.t_dtw / 100 : tok.offsets.from / 1000;
      if (tok.text.startsWith(" ") || !words.length) words.push({ word: tok.text.trim(), start: at, end: tok.offsets.to / 1000 });
      else {
        const w = words[words.length - 1];
        w.word += tok.text;
        w.end = tok.offsets.to / 1000;
      }
    }
  }
  // A word ends where the next begins, at the latest
  words.forEach((w, i) => {
    const next = words[i + 1];
    if (next) w.end = Math.min(w.end, next.start);
    w.end = Math.max(w.end, w.start + 0.05);
    w.start = +w.start.toFixed(3);
    w.end = +w.end.toFixed(3);
  });
  return words;
}

const norm = (w) => w.toLowerCase().replace(/[^\p{L}\p{N}]/gu, "");

/**
 * A known text's words with the times of the words heard: the two lists are lined up (edit distance over words),
 * matched words take their heard times, and any word whisper missed is spread between its neighbours.
 */
export function align(text, heard, duration) {
  const said = text.split(/\s+/).filter(Boolean);
  const a = said.map(norm);
  const b = heard.map((h) => norm(h.word));
  const n = a.length;
  const m = b.length;
  const cost = Array.from({ length: n + 1 }, (_, i) => Array.from({ length: m + 1 }, (_, j) => (i === 0 ? j : j === 0 ? i : 0)));
  const sub = (x, y) => (x === y ? 0 : x && y && (x.startsWith(y) || y.startsWith(x)) ? 0.5 : 1);
  for (let i = 1; i <= n; i++) for (let j = 1; j <= m; j++) cost[i][j] = Math.min(cost[i - 1][j - 1] + sub(a[i - 1], b[j - 1]), cost[i - 1][j] + 1, cost[i][j - 1] + 1);
  const match = new Array(n).fill(null);
  for (let i = n, j = m; i > 0 && j > 0; ) {
    if (cost[i][j] === cost[i - 1][j - 1] + sub(a[i - 1], b[j - 1])) match[--i] = heard[--j];
    else if (cost[i][j] === cost[i - 1][j] + 1) i--;
    else j--;
  }
  const out = said.map((word, i) => ({ word, start: match[i]?.start ?? null, end: match[i]?.end ?? null }));
  // Missed words: spread over the gap between the known ones around them, by length
  for (let i = 0; i < n; ) {
    if (out[i].start !== null) {
      i++;
      continue;
    }
    let k = i;
    while (k < n && out[k].start === null) k++;
    const from = i > 0 ? out[i - 1].end : 0;
    const to = k < n ? out[k].start : duration;
    const size = (w) => Math.max(1, norm(w.word).length);
    const total = out.slice(i, k).reduce((s, w) => s + size(w), 0);
    let t = from;
    for (let j = i; j < k; j++) {
      const d = ((to - from) * size(out[j])) / total;
      out[j].start = t;
      out[j].end = t + d;
      t += d;
    }
    i = k;
  }
  return out.map((w) => ({ word: w.word, start: +w.start.toFixed(3), end: +Math.min(w.end, duration).toFixed(3) }));
}
