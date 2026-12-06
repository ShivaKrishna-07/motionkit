// Renders a film with Remotion to out/<id>.mp4, then finishes it (finish.mjs): streaming loudness, the final
// file in renders/, and a review sheet. Free (local render; it takes a few minutes for a minute of video).
// Usage: node scripts/render.mjs <film> [--id Composition] [--concurrency 50%]
import { spawnSync } from "node:child_process";
import path from "node:path";
import { args, fail, loadFilm, root } from "./lib/film.mjs";

const { plain, flags } = args();
const film = await loadFilm(plain[0]);
const id = flags.id ?? film.id;

const render = spawnSync("npx", ["remotion", "render", "src/index.ts", id, `out/${id}.mp4`, `--concurrency=${flags.concurrency ?? "50%"}`], {
  cwd: root,
  stdio: "inherit",
  shell: process.platform === "win32",
});
if (render.status !== 0) fail(`Remotion couldn't render ${id} (exit ${render.status}). The error is above.`);

const finish = spawnSync(process.execPath, [path.join(root, "scripts", "finish.mjs"), film.name, "--id", id], { cwd: root, stdio: "inherit" });
process.exit(finish.status ?? 1);
