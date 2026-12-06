// Composes a film's music with ElevenLabs Music from its music-plan.js: one section per part of the story, so
// the drop lands on the reveal and the ending on the closing card. Paid (roughly $0.50 a minute; depends on
// the plan), so without --yes it only shows the plan. Any licensed track works instead: save it as the film's
// music file and run analyze-music.mjs.
// Usage: node scripts/music.mjs <film> [--yes]
import fs from "node:fs";
import path from "node:path";
import { args, env, fail, loadFilm, root } from "./lib/film.mjs";

const { plain, flags } = args();
const film = await loadFilm(plain[0]);
const plan = film.musicPlan;
if (!plan) fail(`src/projects/${film.name} has no music-plan.js (export const MUSIC_PLAN = { positive_global_styles, negative_global_styles, sections })`);

const ms = plan.sections.reduce((n, s) => n + s.duration_ms, 0);
console.log(`${(ms / 1000).toFixed(1)} s of music in ${plan.sections.length} sections:`);
for (const s of plan.sections) console.log(`  ${s.section_name.padEnd(24)} ${(s.duration_ms / 1000).toFixed(1)} s  ${s.positive_local_styles.join(", ")}`);
console.log(`→ ${path.relative(root, film.musicFile)}`);
if (!flags.yes) {
  console.log("\nNothing composed: this costs ElevenLabs credits. Run again with --yes to compose.");
  process.exit(0);
}

const res = await fetch("https://api.elevenlabs.io/v1/music?output_format=mp3_44100_128", {
  method: "POST",
  headers: { "xi-api-key": env("ELEVENLABS_API_KEY"), "Content-Type": "application/json" },
  body: JSON.stringify({ model_id: "music_v1", composition_plan: plan, respect_sections_durations: true }),
});
if (!res.ok) fail(`ElevenLabs (composing the music) answered ${res.status}: ${(await res.text()).slice(0, 400)}`);
fs.mkdirSync(path.dirname(film.musicFile), { recursive: true });
fs.writeFileSync(film.musicFile, Buffer.from(await res.arrayBuffer()));
console.log(`Saved. Next: node scripts/analyze-music.mjs ${film.name}`);
