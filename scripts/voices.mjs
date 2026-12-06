// Helps pick a voice. Kokoro: each voice says a line (its own name first, so one joined file can be listened
// to straight through), free, into out/voices/. ElevenLabs: lists the voices on the account with their ids and
// preview links (a free read; making speech is what costs).
// Usage: node scripts/voices.mjs kokoro ["a line to say"] [--voices af_heart,am_michael] [--all] [--speed 1]
//        node scripts/voices.mjs elevenlabs
import fs from "node:fs";
import path from "node:path";
import { args, env, fail, root } from "./lib/film.mjs";
import { ffmpeg } from "./lib/ffmpeg.mjs";

const { plain, flags } = args();
const engine = plain[0];

if (engine === "elevenlabs") {
  const res = await fetch("https://api.elevenlabs.io/v1/voices", { headers: { "xi-api-key": env("ELEVENLABS_API_KEY") } });
  if (!res.ok) fail(`ElevenLabs (listing voices) answered ${res.status}: ${(await res.text()).slice(0, 300)}`);
  const { voices } = await res.json();
  for (const v of voices) console.log(`${v.voice_id}  ${v.name.padEnd(28)} ${Object.values(v.labels ?? {}).join(", ")}\n${"".padEnd(22)}${v.preview_url ?? ""}`);
  console.log(`\n${voices.length} voices. Put one in script.js: VOICE = { engine: "elevenlabs", id: "<id>", model: "eleven_multilingual_v2", settings: {…} }. More at elevenlabs.io/app/voice-library.`);
  process.exit(0);
}
if (engine !== "kokoro") fail("Which engine: node scripts/voices.mjs kokoro, or node scripts/voices.mjs elevenlabs");

const { KOKORO_PICKS, loadKokoro, speak } = await import("./lib/kokoro.mjs");
const tts = await loadKokoro();
const names = flags.voices ? String(flags.voices).split(",") : flags.all ? Object.keys(tts.voices) : Object.keys(KOKORO_PICKS);
const dir = path.join(root, "out", "voices");
fs.mkdirSync(dir, { recursive: true });
const files = [];
for (const v of names) {
  const meta = tts.voices[v];
  if (!meta) fail(`Kokoro has no voice "${v}". Voices: ${Object.keys(tts.voices).join(", ")}`);
  const line = plain[1] ?? "Every frame of this video was written in code, and it took one afternoon.";
  const file = path.join(dir, `kokoro-${v}.wav`);
  await speak(tts, `${meta.name}. ${line}`, file, { voice: v, speed: Number(flags.speed ?? 1) });
  files.push(file);
  console.log(`${v.padEnd(12)} ${(KOKORO_PICKS[v] ?? `${meta.language} ${meta.gender.toLowerCase()}`).padEnd(36)} grade ${meta.overallGrade}`);
}
// All of them joined, with a short gap after each voice
const pads = files.map((_, i) => `[${i}:a]apad=pad_dur=0.7[a${i}]`).join(";");
const joined = `${pads};${files.map((_, i) => `[a${i}]`).join("")}concat=n=${files.length}:v=0:a=1[out]`;
ffmpeg(["-v", "error", "-y", ...files.flatMap((f) => ["-i", f]), "-filter_complex", joined, "-map", "[out]", "-c:a", "libmp3lame", "-q:a", "3", path.join(dir, "kokoro-all.mp3")]);
console.log(`\nEach voice: out/voices/kokoro-<voice>.wav; all of them in one file: out/voices/kokoro-all.mp3`);
console.log(`Use one in script.js: VOICE = { engine: "kokoro", voice: "${names[0]}", speed: 1 }`);
