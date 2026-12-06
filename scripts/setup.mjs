// Sets up everything that installs into the repo, all free: whisper.cpp and its model (speech to text), the
// Kokoro voice model, the word aligner (exact word timings), and Remotion's render browser. ffmpeg is installed
// once per computer (it says how), since it's a system program. Safe to run again: anything already there is
// skipped.
// Usage: npm run setup [-- --model small.en]   (another whisper model: base.en, medium.en, small, medium…)
import { spawnSync } from "node:child_process";
import { args, root } from "./lib/film.mjs";
import { report } from "./lib/check.mjs";
import { FF, INSTALL } from "./lib/ffmpeg.mjs";
import { DEFAULT_MODEL, installWhisper, whisperReady } from "./lib/whisper.mjs";
import { kokoroReady, loadKokoro } from "./lib/kokoro.mjs";
import { alignerReady, loadAligner } from "./lib/align.mjs";

const { flags } = args();
const model = flags.model ?? DEFAULT_MODEL;

if (!FF || FF.slim) console.log(`ffmpeg: the full build isn't installed. Install it (once per computer):\n  ${INSTALL}\n`);

if (whisperReady(model)) console.log(`whisper.cpp with ${model}: already installed`);
else {
  console.log(`whisper.cpp with ${model}: installing…`);
  await installWhisper(model);
}

if (kokoroReady()) console.log("Kokoro: already downloaded");
else {
  console.log("Kokoro: downloading the model (about 330 MB, once)…");
  await loadKokoro();
}

if (alignerReady()) console.log("Word aligner: already downloaded");
else {
  console.log("Word aligner: downloading the model (about 360 MB, once)…");
  await loadAligner();
}

console.log("Render browser: checking…");
spawnSync("npx remotion browser ensure", { cwd: root, stdio: "ignore", shell: true });

console.log("");
report();
