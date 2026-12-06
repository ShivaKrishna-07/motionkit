// What this computer has for making videos, and how to get what's missing. Used by npm run doctor and at the end
// of npm run setup.
import fs from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { root, setting } from "./film.mjs";
import { FF, INSTALL, hasFilter } from "./ffmpeg.mjs";
import { DEFAULT_MODEL, WHISPER_DIR, whisperReady } from "./whisper.mjs";
import { kokoroReady } from "./kokoro.mjs";
import { alignerReady } from "./align.mjs";

/** The full build's filters the scripts use, by what they're for */
const FEATURES = {
  stabilise: ["vidstabdetect", "vidstabtransform", "deshake"],
  colour: ["eq", "curves", "colortemperature", "lut3d", "vignette"],
  clean: ["hqdn3d", "nlmeans", "afftdn", "deesser", "cas"],
  time: ["minterpolate", "rubberband", "atempo"],
  audio: ["loudnorm", "silencedetect", "acompressor", "highpass"],
  export: ["palettegen", "paletteuse", "subtitles"],
};

export function report() {
  const rows = [];
  const add = (ok, name, detail, fix) => rows.push({ ok, name, detail, fix });

  const [major, minor] = process.versions.node.split(".").map(Number);
  add(major > 20 || (major === 20 && minor >= 11), "Node", process.versions.node, "Install Node 20.11 or newer (nodejs.org)");

  if (!FF) add(false, "ffmpeg", "not found", INSTALL);
  else {
    const version = spawnSync(FF.ffmpeg, ["-version"], { encoding: "utf8", env: FF.env }).stdout?.split("\n")[0].replace(/^ffmpeg version (\S+).*/, "$1");
    if (FF.slim) add(false, "ffmpeg", `only Remotion's slim build (${version}): rendering works, editing tools don't`, INSTALL);
    else {
      const missing = Object.values(FEATURES).flat().filter((f) => !hasFilter(f));
      add(!missing.length, "ffmpeg", `${version}, full build${missing.length ? `, missing ${missing.join(", ")}` : ", every feature"}`, `Install a full build: ${INSTALL}`);
    }
  }

  add(whisperReady(), "whisper.cpp", whisperReady() ? `with the ${DEFAULT_MODEL} model (${path.relative(root, WHISPER_DIR)})` : "not installed (speech to text: captions for footage, timings in other languages)", "npm run setup");
  add(kokoroReady(), "Kokoro voice", kokoroReady() ? "model downloaded (free, offline)" : "model not downloaded", "npm run setup");
  add(alignerReady(), "Word aligner", alignerReady() ? "model downloaded (exact word timings for Kokoro and your recordings)" : "model not downloaded", "npm run setup");
  add(setting("ELEVENLABS_API_KEY"), "ElevenLabs key", setting("ELEVENLABS_API_KEY") ? "set in .env (paid voice and music)" : "not set (optional: only for ElevenLabs voice and music)", "Copy .env.example to .env and add ELEVENLABS_API_KEY");
  const browser = fs.existsSync(path.join(root, "node_modules", ".remotion", "chrome-headless-shell"));
  add(browser, "Render browser", browser ? "Remotion's Chrome is downloaded" : "downloads on the first render", "npx remotion browser ensure");

  for (const r of rows) console.log(`${r.ok ? "ok  " : "--  "}${r.name.padEnd(16)}${r.detail}${r.ok ? "" : `\n    ${"".padEnd(16)}→ ${r.fix}`}`);
  return rows;
}
