// Records a film's voice-over, one file per line (public/<audio>/vo-<id>.mp3), each with its word timings, so
// the timeline times every scene and every word cue from the real speech. The film's script.js picks the voice:
//
//   VOICE = { engine: "kokoro", voice: "am_michael", speed: 1 }       free, on this computer (npm run setup)
//   VOICE = { engine: "elevenlabs", id, model, settings }              paid: without --yes it only shows the cost
//   VOICE = { engine: "own", clean: true }                             your own recordings, one per line, in
//                                                                      public/<audio>/takes/<lineId>.wav (or .mp3,
//                                                                      .m4a…), cleaned up and levelled
//
// ElevenLabs returns word timings. Kokoro and your own takes get them by forced alignment (align.mjs: the line's
// own words found in the audio, to about 20 ms); for a language other than English (VOICE.language: "hi"…),
// whisper estimates them. A script with an ElevenLabs id and no engine is ElevenLabs (older films).
// Usage: node scripts/voice.mjs <film> [lineId…] [--yes]
//   no ids: lines that are new, whose text changed, or whose voice changed since they were recorded
//   ids:    those lines, recorded again
import fs from "node:fs";
import path from "node:path";
import { args, env, fail, loadFilm, root } from "./lib/film.mjs";
import { ffmpeg, needFull, probe } from "./lib/ffmpeg.mjs";
import { alignSpeech } from "./lib/align.mjs";
import { align, hear } from "./lib/whisper.mjs";

const { plain, flags } = args();
const film = await loadFilm(plain[0]);
const only = plain.slice(1);
if (!film.script?.LINES) fail(`src/projects/${film.name} has no script.js with LINES`);
const { LINES, VOICE } = film.script;
const engine = VOICE.engine ?? (VOICE.id ? "elevenlabs" : null);
if (!["kokoro", "elevenlabs", "own"].includes(engine)) fail(`script.js's VOICE needs engine: "kokoro", "elevenlabs" or "own"`);

fs.mkdirSync(film.audioDir, { recursive: true });
const timingsFile = path.join(film.audioDir, "vo.json");
const timings = fs.existsSync(timingsFile) ? JSON.parse(fs.readFileSync(timingsFile, "utf8")) : {};
const takesDir = path.join(film.audioDir, "takes");
const take = (id) => {
  if (!fs.existsSync(takesDir)) return null;
  const f = fs.readdirSync(takesDir).find((n) => path.parse(n).name === id);
  return f ? path.join(takesDir, f) : null;
};

/** Who recorded a line, so changing the voice records it again */
const by = (line) =>
  engine === "kokoro" ? `kokoro:${VOICE.voice ?? "af_heart"}:${VOICE.speed ?? 1}` : engine === "elevenlabs" ? `elevenlabs:${VOICE.id}` : `own:${take(line.id) ? Math.round(fs.statSync(take(line.id)).mtimeMs) : "none"}:${VOICE.clean !== false}`;

const unknown = only.filter((id) => !LINES.some((l) => l.id === id));
if (unknown.length) fail(`Not in the script: ${unknown.join(", ")}`);
// Lines recorded before texts and voices were kept count as current
const stale = (l) => !timings[l.id] || (timings[l.id].text ?? l.text) !== l.text || (timings[l.id].by && timings[l.id].by !== by(l));
let todo = only.length ? LINES.filter((l) => only.includes(l.id)) : LINES.filter(stale);
if (engine === "own") {
  const missing = todo.filter((l) => !take(l.id));
  if (missing.length) console.log(`No take yet for: ${missing.map((l) => l.id).join(", ")} (record them as ${path.relative(root, path.join(takesDir, "<lineId>.wav"))})`);
  todo = todo.filter((l) => take(l.id));
}
if (!todo.length) {
  console.log("Every line is recorded and current. Name lines to record them again.");
  process.exit(0);
}

const chars = todo.reduce((n, l) => n + l.text.length, 0);
console.log(`${engine}: ${todo.length} line(s), ${chars} characters:`);
for (const l of todo) console.log(`  ${l.id.padEnd(12)} ${l.text}`);
if (engine === "elevenlabs" && !flags.yes) {
  console.log("\nNothing recorded: this costs ElevenLabs credits. Run again with --yes to record.");
  process.exit(0);
}

function save(line, entry) {
  timings[line.id] = { text: line.text, by: by(line), ...entry };
  console.log(`${line.id.padEnd(12)} ${entry.duration.toFixed(2)}s`);
  // Saved after every line, so a failure halfway keeps what's done (and, for ElevenLabs, what was paid for)
  fs.writeFileSync(timingsFile, JSON.stringify(timings, null, 1));
  fs.writeFileSync(path.join(film.dir, "vo-data.js"), `// Written by scripts/voice.mjs: each recorded line's text, voice, spoken length and word timings\nexport default ${JSON.stringify(timings)};\n`);
}

/** Word timings for a line read from a script: forced alignment in English, whisper otherwise */
async function timed(text, file, duration) {
  const english = !VOICE.language || VOICE.language.startsWith("en");
  const words = english ? await alignSpeech(text, file, duration) : null;
  return words ?? align(text, await hear(file, VOICE.language ? { model: "small", language: VOICE.language } : {}), duration);
}

const tmp = path.join(root, "out", "voice-tmp");
fs.mkdirSync(tmp, { recursive: true });
const mp3 = (id) => path.join(film.audioDir, `vo-${id}.mp3`);

if (engine === "kokoro") {
  needFull("Kokoro voice (MP3 encoding)");
  const { loadKokoro, speak } = await import("./lib/kokoro.mjs");
  const tts = await loadKokoro({ dtype: VOICE.dtype });
  for (const line of todo) {
    const wav = path.join(tmp, `${line.id}.wav`);
    await speak(tts, line.text, wav, { voice: VOICE.voice, speed: VOICE.speed });
    ffmpeg(["-v", "error", "-y", "-i", wav, "-ar", "44100", "-c:a", "libmp3lame", "-q:a", "2", mp3(line.id)]);
    const duration = probe(mp3(line.id)).duration;
    save(line, { duration, words: await timed(line.text, wav, duration) });
  }
}

if (engine === "own") {
  needFull("Cleaning your recordings");
  // Rumble cut, gentle noise reduction, softer esses, even level, silence trimmed from both ends (to 0.1 s),
  // then levelled to -16 LUFS so every line matches
  const trim = "silenceremove=start_periods=1:start_threshold=-45dB:start_silence=0.1";
  const clean = `highpass=f=70,afftdn=nr=10:nf=-40:tn=1,deesser,acompressor=threshold=-21dB:ratio=3:attack=4:release=120:makeup=2,${trim},areverse,${trim},areverse,loudnorm=I=-16:TP=-1.5:LRA=7`;
  for (const line of todo) {
    ffmpeg(["-v", "error", "-y", "-i", take(line.id), "-vn", "-af", VOICE.clean === false ? `${trim},areverse,${trim},areverse` : clean, "-ar", "44100", "-c:a", "libmp3lame", "-q:a", "2", mp3(line.id)]);
    const duration = probe(mp3(line.id)).duration;
    save(line, { duration, words: await timed(line.text, mp3(line.id), duration) });
  }
}

if (engine === "elevenlabs") {
  const key = env("ELEVENLABS_API_KEY");
  /** Characters and their times → words with start and end */
  const words = (chars, starts, ends) => {
    const list = [];
    let current = "";
    let start = 0;
    chars.forEach((c, i) => {
      if (/\s/.test(c)) {
        if (current) list.push({ word: current, start, end: ends[i - 1] ?? start });
        current = "";
        return;
      }
      if (!current) start = starts[i] ?? 0;
      current += c;
    });
    if (current) list.push({ word: current, start, end: ends[chars.length - 1] ?? start });
    return list;
  };
  for (const line of todo) {
    const i = LINES.indexOf(line);
    const res = await fetch(`https://api.elevenlabs.io/v1/text-to-speech/${VOICE.id}/with-timestamps?output_format=mp3_44100_128`, {
      method: "POST",
      headers: { "xi-api-key": key, "Content-Type": "application/json" },
      body: JSON.stringify({
        text: line.text,
        model_id: VOICE.model,
        // The lines around it, so each line is spoken as part of one continuous read
        previous_text: LINES[i - 1]?.text,
        next_text: LINES[i + 1]?.text,
        voice_settings: VOICE.settings,
      }),
    });
    if (!res.ok) fail(`ElevenLabs (recording "${line.id}") answered ${res.status}: ${(await res.text()).slice(0, 300)}`);
    const data = await res.json();
    const a = data.alignment;
    fs.writeFileSync(mp3(line.id), Buffer.from(data.audio_base64, "base64"));
    save(line, { duration: Math.max(...a.character_end_times_seconds), words: words(a.characters, a.character_start_times_seconds, a.character_end_times_seconds) });
  }
}

fs.rmSync(tmp, { recursive: true, force: true });
console.log(`\nSaved to ${path.relative(root, film.audioDir)} and src/projects/${film.name}/vo-data.js. The timeline uses the new timings on the next preview.`);
