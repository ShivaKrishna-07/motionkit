// Kokoro: a free voice that runs on this computer (82M parameters, Apache-2.0, English voices). The model
// downloads once into .cache/models (about 330 MB) and then works offline. No word timings of its own; the
// aligner adds them (align.mjs).
import fs from "node:fs";
import path from "node:path";
import { MODELS_DIR } from "./film.mjs";

export const KOKORO_MODEL = "onnx-community/Kokoro-82M-v1.0-ONNX";
export const KOKORO_CACHE = MODELS_DIR;

/** The best-sounding voices (Kokoro's own ratings); the rest are listed by: node scripts/voices.mjs kokoro --all */
export const KOKORO_PICKS = {
  af_heart: "American woman, warm (the best)",
  af_bella: "American woman, bright",
  af_nicole: "American woman, soft and close",
  bf_emma: "British woman, clear",
  am_michael: "American man, steady",
  am_fenrir: "American man, deep",
  am_puck: "American man, lively",
  bm_george: "British man, classic narrator",
  bm_fable: "British man, storyteller",
};

export const kokoroReady = () => fs.existsSync(path.join(KOKORO_CACHE, ...KOKORO_MODEL.split("/"), "onnx"));

/** Loads the model (downloading it the first time). fp32 sounds best; q8 is a quarter of the size */
export async function loadKokoro({ dtype = "fp32" } = {}) {
  const { env } = await import("@huggingface/transformers");
  env.cacheDir = KOKORO_CACHE;
  const { KokoroTTS } = await import("kokoro-js");
  return KokoroTTS.from_pretrained(KOKORO_MODEL, { dtype, device: "cpu" });
}

/** Speaks `text` into a WAV file and returns its length in seconds */
export async function speak(tts, text, file, { voice = "af_heart", speed = 1 } = {}) {
  if (!tts.voices[voice]) throw new Error(`Kokoro has no voice "${voice}". Voices: ${Object.keys(tts.voices).join(", ")}`);
  const audio = await tts.generate(text, { voice, speed });
  fs.mkdirSync(path.dirname(file), { recursive: true });
  await audio.save(file);
  return audio.audio.length / audio.sampling_rate;
}
