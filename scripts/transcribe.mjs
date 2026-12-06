// The words spoken in any audio or video file, with times, on this computer (whisper.cpp; free). Saved beside the
// file as <name>.words.json for captions in a film (transcriptLines() in src/engine/timeline.js), and as
// subtitles (.srt) for players and platforms that take them.
// Usage: node scripts/transcribe.mjs <file> [--model small.en] [--language hi] [--srt]
//   --language: for speech that isn't English (uses the multilingual small model; npm run setup -- --model small)
import fs from "node:fs";
import path from "node:path";
import { args, fail, root } from "./lib/film.mjs";
import { hear } from "./lib/whisper.mjs";

const { plain, flags } = args();
const file = plain[0] && path.resolve(plain[0]);
if (!file || !fs.existsSync(file)) fail("Give an audio or video file: node scripts/transcribe.mjs <file>");
const words = await hear(file, { ...(flags.model ? { model: flags.model } : flags.language ? { model: "small" } : {}), ...(flags.language ? { language: flags.language } : {}) });
const base = file.replace(/\.\w+$/, "");
fs.writeFileSync(`${base}.words.json`, JSON.stringify({ text: words.map((w) => w.word).join(" "), words }, null, 1));

// Subtitle cues: up to 7 words, broken after a sentence or a pause
const cues = [];
let cur = [];
words.forEach((w, i) => {
  cur.push(w);
  const next = words[i + 1];
  if (!next || cur.length >= 7 || /[.!?]$/.test(w.word) || next.start - w.end > 0.6) {
    cues.push(cur);
    cur = [];
  }
});
const stamp = (s) => new Date(Math.max(0, s) * 1000).toISOString().slice(11, 23).replace(".", ",");
for (const c of cues) console.log(`${c[0].start.toFixed(1).padStart(6)}s  ${c.map((w) => w.word).join(" ")}`);
if (flags.srt) fs.writeFileSync(`${base}.srt`, cues.map((c, i) => `${i + 1}\n${stamp(c[0].start)} --> ${stamp(c[c.length - 1].end)}\n${c.map((w) => w.word).join(" ")}\n`).join("\n"));
console.log(`\n${words.length} words → ${path.relative(root, base)}.words.json${flags.srt ? ` and .srt` : ""}`);
