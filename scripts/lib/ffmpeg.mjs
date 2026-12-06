// Finds and runs ffmpeg and ffprobe. The full build (installed by the user; see the README) has every filter:
// stabilising, LUTs, denoise, colour, pitch-safe speed, subtitles, GIF and WebM. Remotion's own slim build is
// the fallback, enough for levelling and frame grabs; anything that needs more says how to install the full one.
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { fail, root, setting } from "./film.mjs";

const exe = (name) => (process.platform === "win32" ? `${name}.exe` : name);
const runs = (bin) => !spawnSync(bin, ["-version"], { stdio: "ignore" }).error;

/** winget's full build: on the PATH only in terminals opened after installing, so it's looked for here too */
function wingetBin() {
  if (process.platform !== "win32" || !process.env.LOCALAPPDATA) return null;
  const dir = path.join(process.env.LOCALAPPDATA, "Microsoft", "WinGet", "Packages");
  if (!fs.existsSync(dir)) return null;
  for (const pkg of fs.readdirSync(dir).filter((d) => /^Gyan\.FFmpeg/i.test(d))) {
    for (const build of fs.readdirSync(path.join(dir, pkg))) {
      const bin = path.join(dir, pkg, build, "bin");
      if (fs.existsSync(path.join(bin, "ffmpeg.exe"))) return bin;
    }
  }
  return null;
}

function remotionBin() {
  const dir = path.join(root, "node_modules", "@remotion");
  const pkg = fs.existsSync(dir) ? fs.readdirSync(dir).find((d) => d.startsWith("compositor-")) : null;
  return pkg && fs.existsSync(path.join(dir, pkg, exe("ffmpeg"))) ? path.join(dir, pkg) : null;
}

function find() {
  const own = setting("FFMPEG_PATH");
  if (own && fs.existsSync(own)) return { ffmpeg: own, ffprobe: path.join(path.dirname(own), exe("ffprobe")), env: process.env, slim: false };
  if (runs("ffmpeg")) return { ffmpeg: "ffmpeg", ffprobe: "ffprobe", env: process.env, slim: false };
  const winget = wingetBin();
  if (winget) return { ffmpeg: path.join(winget, "ffmpeg.exe"), ffprobe: path.join(winget, "ffprobe.exe"), env: process.env, slim: false };
  const rem = remotionBin();
  // On Linux and macOS its libraries sit beside it
  if (rem) return { ffmpeg: path.join(rem, exe("ffmpeg")), ffprobe: path.join(rem, exe("ffprobe")), env: { ...process.env, LD_LIBRARY_PATH: rem, DYLD_LIBRARY_PATH: rem }, slim: true };
  return null;
}

export const FF = find();

export const INSTALL = {
  win32: "winget install Gyan.FFmpeg",
  darwin: "brew install ffmpeg",
  linux: "sudo apt install ffmpeg   (or your distro's package)",
}[process.platform] ?? "install ffmpeg from ffmpeg.org";

/** Stops with install steps unless the full ffmpeg is here; `what` says what needed it */
export function needFull(what) {
  if (FF && !FF.slim) return;
  fail(`${what} needs the full ffmpeg, and ${FF ? "only Remotion's slim build" : "no ffmpeg"} was found.\nInstall it: ${INSTALL}\nThen open a new terminal and run: npm run doctor`);
}

export function ffmpeg(argv, { check = true, cwd } = {}) {
  if (!FF) fail(`ffmpeg wasn't found. Install it: ${INSTALL}`);
  const r = spawnSync(FF.ffmpeg, ["-hide_banner", ...argv], { encoding: "utf8", maxBuffer: 1 << 28, env: FF.env, cwd });
  if (r.error) fail(`ffmpeg couldn't start (${r.error.message}). Install it: ${INSTALL}`);
  if (check && r.status !== 0) fail(`ffmpeg failed: ${r.stderr.slice(-1200)}`);
  return r;
}

/**
 * What a media file holds: duration, the picture as it displays (rotation applied, as ffmpeg decodes it), its
 * frame rate and whether the rate varies (phones), and whether there's sound.
 */
export function probe(file) {
  if (!FF) fail(`ffprobe wasn't found. Install ffmpeg: ${INSTALL}`);
  const r = spawnSync(FF.ffprobe, ["-v", "error", "-print_format", "json", "-show_format", "-show_streams", file], { encoding: "utf8", maxBuffer: 1 << 26, env: FF.env });
  if (r.error || r.status !== 0) fail(`ffprobe couldn't read ${file}: ${r.error?.message ?? r.stderr.slice(-400)}`);
  const info = JSON.parse(r.stdout);
  const v = info.streams.find((s) => s.codec_type === "video" && !s.disposition?.attached_pic);
  const a = info.streams.find((s) => s.codec_type === "audio");
  const rate = (s) => {
    const [n, d] = (s ?? "0/1").split("/").map(Number);
    return d ? n / d : 0;
  };
  const rotation = Math.abs(Number(v?.side_data_list?.find((d) => d.rotation !== undefined)?.rotation ?? v?.tags?.rotate ?? 0)) % 180;
  const fps = rate(v?.avg_frame_rate);
  return {
    duration: Number(info.format.duration ?? v?.duration ?? a?.duration ?? 0),
    video: v ? { width: rotation === 90 ? v.height : v.width, height: rotation === 90 ? v.width : v.height, fps, variable: Math.abs(rate(v.r_frame_rate) - fps) > 0.01, codec: v.codec_name } : null,
    audio: a ? { codec: a.codec_name, rate: Number(a.sample_rate), channels: a.channels } : null,
  };
}

/** Whether this ffmpeg has a filter (the full build has all of them) */
export function hasFilter(name) {
  if (!FF) return false;
  const r = spawnSync(FF.ffmpeg, ["-hide_banner", "-filters"], { encoding: "utf8", env: FF.env });
  return new RegExp(`^ \\S+ ${name} `, "m").test(r.stdout ?? "");
}
