// What every script needs: the film it works on (its folder, settings, timeline and script), the repo's .env,
// and a way to stop with a clear message.
import fs from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";

export const root = path.resolve(import.meta.dirname, "..", "..");

export function fail(message) {
  console.error(message);
  process.exit(1);
}

/** Splits argv into plain arguments and --flags (`--id X`, `--every 2`, `--yes`) */
export function args(argv = process.argv.slice(2)) {
  const plain = [];
  const flags = {};
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (!a.startsWith("--")) plain.push(a);
    else if (argv[i + 1] !== undefined && !argv[i + 1].startsWith("--")) flags[a.slice(2)] = argv[++i];
    else flags[a.slice(2)] = true;
  }
  return { plain, flags };
}

/**
 * A film by its folder under src/projects ("showcase", "prodo/v2"…), with its settings.js:
 * id (the main composition), audio (its folder under public/), music (the music file under public/, default
 * <audio>/music.mp3) and output (the finished file's name in renders/).
 */
export async function loadFilm(name) {
  if (!name) fail("Name the film: its folder under src/projects, for example showcase or prodo/v2");
  const dir = path.join(root, "src", "projects", name);
  const settings = path.join(dir, "settings.js");
  if (!fs.existsSync(settings)) fail(`There's no film at src/projects/${name} (a film folder has a settings.js)`);
  const { FILM } = await import(pathToFileURL(settings).href);
  const load = async (file) => (fs.existsSync(path.join(dir, file)) ? import(pathToFileURL(path.join(dir, file)).href) : null);
  const musicFile = path.join(root, "public", FILM.music ?? `${FILM.audio}/music.mp3`);
  return {
    name,
    dir,
    ...FILM,
    audioDir: path.join(root, "public", FILM.audio),
    musicFile,
    /** music: null means the film plays none, whatever files are in its folder */
    hasMusic: FILM.music !== null && fs.existsSync(musicFile),
    timeline: await load("timeline.js"),
    script: await load("script.js"),
    musicPlan: (await load("music-plan.js"))?.MUSIC_PLAN ?? null,
  };
}

/** A setting from the environment or the repo's .env, or undefined */
export function setting(key) {
  const file = path.join(root, ".env");
  const vars = fs.existsSync(file)
    ? Object.fromEntries(
        fs
          .readFileSync(file, "utf8")
          .split(/\r?\n/)
          .filter((l) => /^[A-Z_][A-Z0-9_]*=/.test(l))
          .map((l) => [l.slice(0, l.indexOf("=")), l.slice(l.indexOf("=") + 1).trim().replace(/^["']|["']$/g, "")])
      )
    : {};
  return process.env[key] || vars[key] || undefined;
}

/** A key the script can't work without */
export function env(key) {
  const value = setting(key);
  if (!value) fail(`${key} is missing: add it to .env (copy .env.example)`);
  return value;
}

/** Every voice line a film's timeline places, in film seconds (engine timelines and hand-built ones alike) */
export function spokenLines(timeline) {
  return timeline.SCENES.flatMap((s) => s.lines.map((l) => ({ id: l.id, start: s.start + l.start, end: s.start + l.end, estimated: Boolean(l.estimated) })));
}

/**
 * Where a film's voice leaves dead air: a late first line, long gaps between lines, a long wait after the last one,
 * and how little of the film the voice covers. Music carries a pause, so a film with music may breathe longer; a
 * film without it goes silent in every gap. Long gaps almost always mean a script too short for the film's length,
 * padded out with `min` or `seconds`; the fix is more script or a shorter film, never padding.
 */
export function pacingNotes(timeline, { music = false } = {}) {
  const lines = spokenLines(timeline).sort((a, b) => a.start - b.start);
  if (!lines.length) return [];
  const limit = music ? { start: 6, gap: 3, after: 4, voiced: 0.45 } : { start: 2, gap: 1.5, after: 3, voiced: 0.7 };
  const why = music ? "" : " (no music, so it's silence)";
  const sceneAt = (t) => timeline.SCENES.find((s) => t >= s.start && t < s.start + s.length)?.id ?? "?";
  const notes = [];
  if (lines[0].start > limit.start) notes.push(`the voice starts ${lines[0].start.toFixed(1)} s in${why}`);
  let end = lines[0].end;
  let last = lines[0].id;
  for (const l of lines.slice(1)) {
    if (l.start - end > limit.gap) notes.push(`${(l.start - end).toFixed(1)} s with no voice between "${last}" and "${l.id}" (${end.toFixed(1)}–${l.start.toFixed(1)} s, scene ${sceneAt(end + 0.01)})${why}`);
    if (l.end > end) [end, last] = [l.end, l.id];
  }
  const after = timeline.TOTAL_SECONDS - end;
  if (after > limit.after) notes.push(`${after.toFixed(1)} s after the last line; the call to action needs 1.5 to 3`);
  const voiced = lines.reduce((s, l) => s + (l.end - l.start), 0) / timeline.TOTAL_SECONDS;
  if (voiced < limit.voiced) notes.push(`the voice covers ${Math.round(voiced * 100)}% of the film: write more script (about 2 words per second of film) or make the film shorter`);
  return notes;
}

/** Where downloaded speech models live (Kokoro, the aligner), inside the repo but not in git */
export const MODELS_DIR = path.join(root, ".cache", "models");
