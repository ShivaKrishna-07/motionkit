// Word timings for speech whose words are known (a script line read by Kokoro or by you): forced alignment. A
// small speech model (wav2vec2, English, on this computer) says how likely each letter is in every 20 ms of the
// audio, and the line's own letters are walked through those odds in order (Viterbi over CTC), so each word gets
// the moment it's actually said, to about 20 ms. Whisper is only an estimate for this (often 0.1–0.3 s late), so
// it's kept for speech with no script (footage) and for other languages.
import fs from "node:fs";
import path from "node:path";
import { MODELS_DIR } from "./film.mjs";
import { readAudio } from "./media.mjs";

export const ALIGN_MODEL = "Xenova/wav2vec2-base-960h";
const FRAME = 0.02;

export const alignerReady = () => fs.existsSync(path.join(MODELS_DIR, ...ALIGN_MODEL.split("/"), "onnx"));

let aligner;
export async function loadAligner() {
  if (aligner) return aligner;
  const { env, AutoModelForCTC, AutoProcessor, AutoTokenizer } = await import("@huggingface/transformers");
  env.cacheDir = MODELS_DIR;
  const [processor, tokenizer, model] = await Promise.all([AutoProcessor.from_pretrained(ALIGN_MODEL), AutoTokenizer.from_pretrained(ALIGN_MODEL), AutoModelForCTC.from_pretrained(ALIGN_MODEL, { dtype: "fp32", device: "cpu" })]);
  const vocab = tokenizer.model.vocab;
  const ids = vocab instanceof Map ? Object.fromEntries(vocab) : Array.isArray(vocab) ? Object.fromEntries(vocab.map((c, i) => [c, i])) : vocab;
  aligner = { processor, model, ids };
  return aligner;
}

/** The letters the model knows (A–Z and '), or null for a word it can't place (numbers, symbols) */
const letters = (word) => {
  if (/\d/.test(word)) return null;
  const s = word.toUpperCase().replace(/[^A-Z']/g, "");
  return s || null;
};

/** Each word of `text` with when it starts and ends in the audio file, in seconds */
export async function alignSpeech(text, file, duration) {
  const { processor, model, ids } = await loadAligner();
  const [mono] = readAudio(file, { rate: 16000, channels: 1 });
  const { logits } = await model(await processor(mono));
  const [, T, V] = logits.dims;
  const raw = logits.data;
  // Log odds per frame
  const em = new Float32Array(T * V);
  for (let t = 0; t < T; t++) {
    let max = -Infinity;
    for (let v = 0; v < V; v++) max = Math.max(max, raw[t * V + v]);
    let sum = 0;
    for (let v = 0; v < V; v++) sum += Math.exp(raw[t * V + v] - max);
    const log = max + Math.log(sum);
    for (let v = 0; v < V; v++) em[t * V + v] = raw[t * V + v] - log;
  }

  // The letters to find, words joined by the word break "|"
  const words = text.split(/\s+/).filter(Boolean).map((word) => ({ word, chars: letters(word) }));
  const tokens = [];
  const owner = [];
  words.forEach((w, i) => {
    if (!w.chars) return;
    if (tokens.length) {
      tokens.push(ids["|"]);
      owner.push(-1);
    }
    for (const c of w.chars) {
      tokens.push(ids[c]);
      owner.push(i);
    }
  });
  const blank = ids["<pad>"];
  const J = tokens.length;
  if (!J || J > T) return null;

  // Best path: at each frame either stay (blank) or take the next letter
  const W = J + 1;
  const trellis = new Float64Array((T + 1) * W).fill(-Infinity);
  trellis[0] = 0;
  for (let t = 0; t < T; t++) {
    const row = t * W;
    const next = (t + 1) * W;
    const e = t * V;
    trellis[next] = trellis[row] + em[e + blank];
    for (let j = 1; j <= J; j++) trellis[next + j] = Math.max(trellis[row + j] + em[e + blank], trellis[row + j - 1] + em[e + tokens[j - 1]]);
  }
  const frameOf = new Int32Array(J);
  for (let t = T - 1, j = J; t >= 0 && j > 0; t--) {
    const row = t * W;
    if (trellis[row + j - 1] + em[t * V + tokens[j - 1]] >= trellis[row + j] + em[t * V + blank]) frameOf[--j] = t;
  }

  const out = words.map((w) => ({ word: w.word, start: null, end: null }));
  tokens.forEach((_, k) => {
    const i = owner[k];
    if (i < 0) return;
    const at = frameOf[k] * FRAME;
    if (out[i].start === null) out[i].start = at;
    out[i].end = at + FRAME * 2;
  });
  // A word ends by the time the next begins; words the model couldn't place are spread between their neighbours
  for (let i = 0; i < out.length; ) {
    if (out[i].start !== null) {
      i++;
      continue;
    }
    let k = i;
    while (k < out.length && out[k].start === null) k++;
    const from = i > 0 ? out[i - 1].end : 0;
    const to = k < out.length ? out[k].start : duration;
    const step = (to - from) / (k - i);
    for (let j = i; j < k; j++) {
      out[j].start = from + step * (j - i);
      out[j].end = from + step * (j - i + 1);
    }
    i = k;
  }
  return out.map((w, i) => ({ word: w.word, start: +w.start.toFixed(3), end: +Math.min(w.end, out[i + 1]?.start ?? duration, duration).toFixed(3) }));
}
