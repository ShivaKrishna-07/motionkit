// Prepares a clip for a film: your recording, a screen capture, B-roll or a voice memo. Phones record variable
// frame rates and odd codecs that preview badly, so every clip comes out as a steady-rate H.264 MP4 (a key frame
// every second, so scrubbing is quick), and on the way it can be trimmed, reframed, sped up, steadied, cleaned
// and colour graded with ffmpeg's full set of filters. Free.
//
// Usage: node scripts/footage.mjs <input> [--film <name>] [--name <out>] [options]
//   → public/<film>/footage/<name>.mp4 (use it with staticFile("<film>/footage/<name>.mp4")), or out/footage/
//
//   --from 3.5 --to 12            keep only this part (seconds)
//   --vertical | --square | --wide | --size 1080x1350    reframe to fill that shape (cropping, never stretching)
//   --focus 0.5,0.4               what to keep when cropping: x,y from 0 to 1 (default the centre)
//   --fps 30                      frame rate (default 30)
//   --speed 2                     faster (0.5 = slower); the voice keeps its pitch. --smooth makes slow motion
//                                 with in-between frames instead of repeated ones
//   --look punchy                 a colour look: clean, punchy, warm, cool, film, moody, mono (the same names
//                                 as the kit's <Footage look>, which grades live instead)
//   --bright 0.04 --contrast 1.1 --saturation 1.2 --gamma 0.95 --temp 5600   fine colour (temp in kelvin:
//                                 lower is warmer)
//   --lut grade.cube              a 3D LUT from any colour tool
//   --stabilize                   steady a handheld shot (analyses it first, then smooths the camera path)
//   --denoise [strong]            remove grain and noise (strong is slower and cleaner)
//   --sharpen                     crisper detail (contrast-adaptive, no halos)
//   --cut-silence [0.5]           remove pauses longer than that many seconds (talking clips); --silence-db -35
//   --clean-audio                 voice clean-up: rumble, noise, esses, even level (-16 LUFS)
//   --mute                        drop the sound
//   --transcribe                  the words spoken, with times, into <name>.words.json (for captions)
//
// A file with no picture (a voice memo, a podcast) gets the sound options and comes out as <name>.mp3.
import fs from "node:fs";
import path from "node:path";
import { args, fail, loadFilm, root } from "./lib/film.mjs";
import { ffmpeg, hasFilter, needFull, probe } from "./lib/ffmpeg.mjs";

const { plain, flags } = args();
const input = plain[0] && path.resolve(plain[0]);
if (!input || !fs.existsSync(input)) fail("Give the clip to prepare: node scripts/footage.mjs <file> [--film name] [options]");
needFull("Preparing footage");
const info = probe(input);
const film = flags.film ? await loadFilm(flags.film) : null;
const name = flags.name ?? path.parse(input).name.replace(/[^\w-]+/g, "-");
const outDir = film ? path.join(root, "public", film.name, "footage") : path.join(root, "out", "footage");
const output = path.join(outDir, `${name}.${info.video ? "mp4" : "mp3"}`);
fs.mkdirSync(outDir, { recursive: true });
const tmp = path.join(root, "out", `footage-tmp-${process.pid}`);
fs.mkdirSync(tmp, { recursive: true });

const num = (k, d) => (flags[k] === undefined || flags[k] === true ? d : Number(flags[k]));
const from = num("from", 0);
const to = flags.to !== undefined ? num("to") : info.duration;
const trim = ["-ss", String(from), "-to", String(to)];
const fps = num("fps", 30);
const speed = num("speed", 1);
const v = [];
const a = [];

/** The looks, as ffmpeg filters (kit/looks.ts has the same names as live CSS) */
const LOOKS = {
  clean: "eq=contrast=1.04:saturation=1.06",
  punchy: "eq=contrast=1.12:saturation=1.28:gamma=0.98,cas=0.35",
  warm: "colortemperature=temperature=5200:mix=0.7,eq=contrast=1.05:saturation=1.1",
  cool: "colortemperature=temperature=8200:mix=0.7,eq=contrast=1.06:saturation=0.98",
  film: "curves=r='0/0.05 0.5/0.52 1/0.96':g='0/0.04 0.5/0.5 1/0.97':b='0/0.07 0.5/0.48 1/0.92',eq=saturation=0.88,vignette=PI/6",
  moody: "eq=contrast=1.14:saturation=0.82:brightness=-0.03:gamma=0.96,vignette=PI/5",
  mono: "hue=s=0,eq=contrast=1.12",
};

if (info.video) {
  if (flags.stabilize) {
    // Pass one finds the shake; the transform below smooths it, zooming in just enough to hide the edges
    console.log("Stabilising: analysing the shot…");
    ffmpeg(["-v", "error", "-y", ...trim, "-i", input, "-vf", "vidstabdetect=shakiness=6:accuracy=15:result=shake.trf", "-f", "null", "-"], { cwd: tmp });
    v.push("vidstabtransform=input=shake.trf:smoothing=24:optzoom=1:interpol=bicubic");
  }
  if (flags.denoise) v.push(flags.denoise === "strong" ? "nlmeans=s=2.5:p=7:r=15" : "hqdn3d=2.5:2:5:4");

  const target = flags.vertical ? [1080, 1920] : flags.square ? [1080, 1080] : flags.wide ? [1920, 1080] : flags.size ? String(flags.size).split("x").map(Number) : null;
  if (target) {
    const [tw, th] = target;
    const { width: W, height: H } = info.video;
    const [fx, fy = 0.5] = String(flags.focus ?? "0.5").split(",").map(Number);
    const even = (n) => Math.floor(n / 2) * 2;
    const [cw, ch] = W / H > tw / th ? [even(H * (tw / th)), even(H)] : [even(W), even(W / (tw / th))];
    v.push(`crop=${cw}:${ch}:${Math.round((W - cw) * fx)}:${Math.round((H - ch) * fy)}`, `scale=${tw}:${th}:flags=lanczos`);
  }
  v.push("setsar=1");

  if (flags.look) {
    if (!LOOKS[flags.look]) fail(`No look "${flags.look}". Looks: ${Object.keys(LOOKS).join(", ")}`);
    v.push(LOOKS[flags.look]);
  }
  const eq = [["bright", "brightness"], ["contrast", "contrast"], ["saturation", "saturation"], ["gamma", "gamma"]].filter(([k]) => flags[k] !== undefined).map(([k, e]) => `${e}=${Number(flags[k])}`);
  if (eq.length) v.push(`eq=${eq.join(":")}`);
  if (flags.temp) v.push(`colortemperature=temperature=${Number(flags.temp)}`);
  if (flags.lut) {
    if (!fs.existsSync(flags.lut)) fail(`No LUT file at ${flags.lut}`);
    fs.copyFileSync(flags.lut, path.join(tmp, "grade.cube"));
    v.push("lut3d=file=grade.cube");
  }
  if (flags.sharpen) v.push("cas=0.6");
  v.push(`fps=${fps}`);
}

// Pauses: found in the sound, then every part with speech is kept, with a little air either side
if (flags["cut-silence"]) {
  if (!info.audio) fail("--cut-silence needs a clip with sound");
  const gap = num("cut-silence", 0.5);
  const r = ffmpeg(["-v", "info", ...trim, "-i", input, "-vn", "-af", `silencedetect=n=${num("silence-db", -35)}dB:d=${gap}`, "-f", "null", "-"], { check: false });
  const length = to - from;
  const quiet = [];
  let start = null;
  for (const [, kind, t] of r.stderr.matchAll(/silence_(start|end): ([\d.]+)/g)) {
    if (kind === "start") start = Number(t);
    else if (start !== null) quiet.push([start, Number(t)]);
    if (kind === "end") start = null;
  }
  // A clip that ends quietly has a start with no end
  if (start !== null) quiet.push([start, length]);
  // Keep 0.15 s of air next to speech (none needed at the clip's very start and end)
  for (const q of quiet) {
    if (q[0] > 0) q[0] += 0.15;
    if (q[1] < length) q[1] -= 0.15;
  }
  const keep = [];
  let at = 0;
  for (const [s, e] of quiet.filter(([s, e]) => e > s)) {
    if (s > at) keep.push([at, s]);
    at = e;
  }
  if (length > at) keep.push([at, length]);
  const cut = quiet.reduce((n, [s, e]) => n + Math.max(0, e - s), 0);
  console.log(`Cutting ${quiet.length} pause(s), ${cut.toFixed(1)} s in all`);
  const expr = keep.map(([s, e]) => `between(t,${s.toFixed(3)},${e.toFixed(3)})`).join("+");
  if (info.video) v.push(`select='${expr}'`, "setpts=N/FRAME_RATE/TB");
  a.push(`aselect='${expr}'`, "asetpts=N/SR/TB");
}

if (speed !== 1) {
  if (info.video) {
    v.push(`setpts=PTS/${speed}`);
    v.push(flags.smooth && speed < 1 ? `minterpolate=fps=${fps}:mi_mode=mci:mc_mode=aobmc:vsbmc=1` : `fps=${fps}`);
  }
  a.push(hasFilter("rubberband") ? `rubberband=tempo=${speed}` : `atempo=${speed}`);
}
if (flags["clean-audio"]) a.push("highpass=f=70,afftdn=nr=10:nf=-40:tn=1,deesser,acompressor=threshold=-21dB:ratio=3:attack=4:release=120:makeup=2,loudnorm=I=-16:TP=-1.5:LRA=9");
a.push("aresample=48000");
if (info.video) v.push("format=yuv420p");

const sound = info.audio && !flags.mute ? ["-af", a.join(","), ...(info.video ? ["-c:a", "aac", "-b:a", "192k"] : ["-c:a", "libmp3lame", "-q:a", "2"])] : ["-an"];
const picture = info.video ? ["-vf", v.join(","), "-c:v", "libx264", "-preset", "slow", "-crf", "17", "-g", String(fps), "-pix_fmt", "yuv420p", "-movflags", "+faststart"] : [];
if (!info.video && !info.audio) fail(`${input} has neither picture nor sound`);
console.log(`Encoding ${path.relative(root, output)}…`);
ffmpeg(["-v", "error", "-y", ...trim, "-i", input, ...picture, ...sound, output], { cwd: tmp });
fs.rmSync(tmp, { recursive: true, force: true });

const done = probe(output);
const where = film ? `staticFile("${film.name}/footage/${path.basename(output)}")` : path.relative(root, output);
console.log(`${done.duration.toFixed(2)} s${done.video ? `, ${done.video.width}×${done.video.height} at ${fps} fps` : ""} → ${where}`);

if (flags.transcribe) {
  const { hear } = await import("./lib/whisper.mjs");
  const words = await hear(output, flags.language ? { model: "small", language: flags.language } : {});
  const file = output.replace(/\.\w+$/, ".words.json");
  fs.writeFileSync(file, JSON.stringify({ text: words.map((w) => w.word).join(" "), words }, null, 1));
  console.log(`${words.length} words → ${path.relative(root, file)} (captions: transcriptLines() in src/engine/timeline.js)`);
}
