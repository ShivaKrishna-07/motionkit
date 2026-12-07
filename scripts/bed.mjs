// A music bed made from plain maths, so every film can have music that is free, ours and exactly on its beat:
// warm chords, a soft bass, a plucked arpeggio and light drums at the tempo you pick, as long as the film, with a
// short build into the groove and a held chord at the end. The first beat is at 0, so the beat grid needs no
// analysing. A licensed track the user gives you is still the better choice; this is the free one. Free.
// Usage: node scripts/bed.mjs <film> [--mood calm|bright|drive] [--bpm 112] [--key D] [--intro 2] [--seconds 30]
//   → public/<audio>/music.mp3 and beats.json; it prints what to set in timeline.js and settings.js
//   --out <file.mp3|.wav> saves it somewhere else (to try moods without touching the film)
//   --force replaces a music.mp3 that isn't a bed (the user's own track); without it, such a track is kept
import fs from "node:fs";
import path from "node:path";
import { args, fail, loadFilm, root } from "./lib/film.mjs";
import { ffmpeg, writeWav } from "./lib/media.mjs";

const RATE = 44100;

/**
 * calm:   soft and warm, for explainers, personal stories and quiet products (major sevenths, no backbeat)
 * bright: light and moving, for launches and product demos (pop chords, a soft four-on-the-floor)
 * drive:  pushing, for ads and fast social cuts (minor, sixteenth hats, more pump)
 */
const MOODS = {
  calm: { bpm: 90, key: "F", chords: ["IVmaj7", "V6", "iii7", "vi7"], home: "Imaj7", arp: [3, 2, 1, 2], arpStep: 1, bass: [0, 2], bassLen: 1.8, kick: [0, 2.5], clap: [], hats: "shaker", pump: 0.15, intro: 2 },
  bright: { bpm: 112, key: "D", chords: ["I", "V", "vi", "IV"], home: "I", arp: [0, 1, 2, 3, 2, 1, 2, 3], arpStep: 0.5, bass: [0, 0.5, 1, 1.5, 2, 2.5, 3, 3.5], bassLen: 0.45, kick: [0, 1, 2, 3], clap: [1, 3], hats: "offbeat", pump: 0.35, intro: 2 },
  drive: { bpm: 124, key: "C", chords: ["vi", "IV", "I", "V"], home: "vi", arp: [0, 1, 2, 3, 1, 2, 3, 2], arpStep: 0.25, bass: [0.5, 1.5, 2.5, 3.5], bassLen: 0.4, kick: [0, 1, 2, 3], clap: [1, 3], hats: "sixteenths", pump: 0.5, intro: 1 },
};

/** Chords in C: the pad's voicing (smooth from one to the next) and the bass root, as MIDI notes */
const CHORDS = {
  I: { pad: [55, 60, 64, 67], bass: 36 },
  V: { pad: [55, 59, 62, 67], bass: 43 },
  vi: { pad: [57, 60, 64, 69], bass: 45 },
  IV: { pad: [57, 60, 65, 69], bass: 41 },
  IVmaj7: { pad: [53, 57, 60, 64], bass: 41 },
  V6: { pad: [55, 59, 62, 64], bass: 43 },
  iii7: { pad: [52, 55, 59, 62], bass: 40 },
  vi7: { pad: [55, 57, 60, 64], bass: 45 },
  Imaj7: { pad: [52, 55, 59, 64], bass: 36 },
};
const KEYS = { C: 0, "C#": 1, Db: 1, D: 2, "D#": 3, Eb: 3, E: 4, F: 5, "F#": 6, Gb: 6, G: -5, "G#": -4, Ab: -4, A: -3, "A#": -2, Bb: -2, B: -1 };

const { plain, flags } = args();
const film = await loadFilm(plain[0]);
const mood = MOODS[flags.mood ?? "bright"];
if (!mood) fail(`--mood is one of: ${Object.keys(MOODS).join(", ")}`);
const bpm = Number(flags.bpm ?? mood.bpm);
const keyName = flags.key ?? mood.key;
const shift = KEYS[keyName];
if (!(bpm >= 60 && bpm <= 180)) fail("--bpm is a tempo between 60 and 180");
if (shift === undefined) fail(`--key is a note name: ${Object.keys(KEYS).join(", ")}`);
const seconds = Number(flags.seconds ?? film.timeline?.TOTAL_SECONDS);
if (!(seconds > 2)) fail("The film has no timeline to measure; pass --seconds");

// The film's music.mp3 (the name the other music scripts use) unless --out says otherwise. beats.json marks a bed
// made here, so a bed is remade freely but the user's own track is never replaced by accident
const file = flags.out ? path.resolve(flags.out) : path.join(film.audioDir, "music.mp3");
const beatsFile = path.join(path.dirname(file), "beats.json");
const isBed = fs.existsSync(beatsFile) && Boolean(JSON.parse(fs.readFileSync(beatsFile, "utf8")).bed);
if (fs.existsSync(file) && !isBed && !flags.force) fail(`${path.relative(root, file)} is already there and isn't a bed made here (the film's own track?). Keep it, or pass --force to replace it, or --out <file> to save the bed elsewhere.`);

const beat = 60 / bpm;
const bar = 4 * beat;
// The last chord lands on a beat at least ~1.2 s before the end and rings out; the file runs a little past the
// film, whose music fades over its last 1.5 s anyway
const endHit = Math.max(bar, Math.floor((seconds - 1.2) / beat) * beat);
const introBars = Math.min(Number(flags.intro ?? mood.intro), Math.floor(endHit / bar) - 1);
const drop = Math.max(0, introBars) * bar;
const N = Math.ceil((seconds + 1) * RATE);
const hz = (m) => 440 * 2 ** ((m + shift - 69) / 12);

let seed = 7;
const rand = () => ((seed = (seed * 16807) % 2147483647) / 2147483647) * 2 - 1;

// One cycle of each waveform, built from its harmonics, so nothing aliases
const SIZE = 4096;
function table(amps) {
  const t = new Float32Array(SIZE + 1);
  amps.forEach((a, h) => {
    if (a) for (let i = 0; i <= SIZE; i++) t[i] += a * Math.sin((2 * Math.PI * (h + 1) * i) / SIZE);
  });
  let peak = 0;
  for (const v of t) peak = Math.max(peak, Math.abs(v));
  return t.map((v) => v / peak);
}
/** A rounded saw: chords */
const WARM = table(Array.from({ length: 24 }, (_, i) => Math.exp(-i / 8) / (i + 1)));
/** A soft square (odd harmonics): the pluck's bright start */
const HOLLOW = table(Array.from({ length: 15 }, (_, i) => (i % 2 === 0 ? 1 / (i + 1) ** 1.6 : 0)));
const SINE = table([1]);
const read = (tab, phase) => {
  const x = (phase - Math.floor(phase)) * SIZE;
  const i = Math.floor(x);
  return tab[i] + (tab[i + 1] - tab[i]) * (x - i);
};

/** A state-variable filter (TPT): low, band or high pass, cutoff settable every sample */
function svf(type) {
  let s1 = 0;
  let s2 = 0;
  return (x, fc, q = 0.707) => {
    const g = Math.tan((Math.PI * Math.min(fc, RATE * 0.45)) / RATE);
    const k = 1 / q;
    const a1 = 1 / (1 + g * (g + k));
    const a2 = g * a1;
    const a3 = g * a2;
    const v3 = x - s2;
    const v1 = a1 * s1 + a2 * v3;
    const v2 = s2 + a2 * s1 + a3 * v3;
    s1 = 2 * v1 - s1;
    s2 = 2 * v2 - s2;
    return type === "low" ? v2 : type === "band" ? v1 : x - k * v1 - v2;
  };
}

const bus = () => [new Float32Array(N), new Float32Array(N)];
const pads = bus();
const bass = bus();
const arps = bus();
const drums = bus();
const verbSend = bus();
const delaySend = new Float32Array(N);

/** Adds a sound made sample by sample (fn(t) → [left, right]) into a bus from second `at` */
function add(target, at, length, fn, send = 0) {
  const a = Math.round(at * RATE);
  const n = Math.min(Math.round(length * RATE), N - a);
  for (let i = 0; i < n; i++) {
    const [l, r] = fn(i / RATE);
    target[0][a + i] += l;
    target[1][a + i] += r;
    if (send) {
      verbSend[0][a + i] += l * send;
      verbSend[1][a + i] += r * send;
    }
  }
}

// The chord for each bar, then the home chord held at the end
const chordAt = (b) => CHORDS[mood.chords[b % mood.chords.length]];
const bars = Math.ceil(endHit / bar - 1e-9);

// Pads: two slightly detuned voices per note, one left and one right; they swell in during the intro
for (let b = 0; b <= bars; b++) {
  const last = b === bars;
  const at = last ? endHit : b * bar;
  const len = last ? seconds + 1 - endHit : Math.min(bar, endHit - at);
  if (len <= 0) continue;
  const chord = last ? CHORDS[mood.home] : chordAt(b);
  const attack = at < drop ? 0.9 : 0.25;
  const release = last ? 2.2 : 0.45;
  for (const note of chord.pad) {
    const f = hz(note);
    const fl = f * 2 ** (-6 / 1200);
    const fr = f * 2 ** (6 / 1200);
    const ph = Math.abs(rand());
    add(pads, at, len + release, (t) => {
      const env = Math.min(1, t / attack) * (t > len ? Math.exp(-(t - len) / (release / 4)) : 1);
      return [read(WARM, ph + fl * t) * env * 0.11, read(WARM, ph + 0.37 + fr * t) * env * 0.11];
    }, 0.35);
  }
}

// Bass: the chord's root, plucked and round, from the drop on
for (let b = Math.round(drop / bar); b <= bars; b++) {
  const last = b === bars;
  const hits = last ? [0] : mood.bass;
  for (const x of hits) {
    const at = last ? endHit : b * bar + x * beat;
    if (!last && at >= endHit) continue;
    const len = last ? 1.6 : Math.min(beat * mood.bassLen, endHit - at);
    const f = hz((last ? CHORDS[mood.home] : chordAt(b)).bass);
    add(bass, at, len + 0.08, (t) => {
      const env = Math.min(1, t / 0.005) * (0.65 + 0.35 * Math.exp(-t / 0.12)) * (t > len ? Math.exp(-(t - len) / 0.025) : 1);
      const s = (read(SINE, f * t) + 0.22 * read(WARM, f * t)) * env * 0.42;
      return [s, s];
    });
  }
}

// The arpeggio: chord tones an octave up, plucked, panned a little left and right, into the echo and the room
{
  let k = 0;
  for (let at = 0; at < endHit - 1e-6; at += mood.arpStep * beat, k++) {
    const b = Math.floor(at / bar + 1e-9);
    const tones = chordAt(b).pad;
    const f = hz(tones[mood.arp[k % mood.arp.length] % tones.length] + 12);
    const amp = (at < drop ? 0.5 + 0.5 * (at / Math.max(drop, 1e-6)) : 1) * (k % 2 ? 0.78 : 1) * (0.9 + 0.1 * rand()) * 0.13;
    const decay = Math.min(0.3, mood.arpStep * beat * 1.1);
    const pan = k % 2 ? 0.3 : -0.3;
    add(arps, at, decay * 5, (t) => {
      const bright = Math.exp(-t / 0.09);
      const s = (read(SINE, f * t) * (1 - bright) + read(HOLLOW, f * t) * bright) * Math.min(1, t / 0.003) * Math.exp(-t / decay) * amp;
      return [s * (1 - pan), s * (1 + pan)];
    }, 0.25);
  }
  for (let n = 0; n < N; n++) delaySend[n] = (arps[0][n] + arps[1][n]) * 0.15;
}

// Drums
const kicks = [];
function kick(at, vel) {
  kicks.push(at);
  let phase = 0;
  add(drums, at, 0.45, (t) => {
    phase += (48 + 90 * Math.exp(-t / 0.035)) / RATE;
    const s = Math.tanh(1.6 * (Math.sin(2 * Math.PI * phase) * Math.exp(-t / 0.2) + rand() * 0.25 * Math.exp(-t / 0.002))) * 0.5 * vel;
    return [s, s];
  });
}
function clap(at, vel) {
  const f = svf("band");
  add(drums, at, 0.45, (t) => {
    const bursts = [0, 0.011, 0.022].reduce((s, b) => s + (t >= b ? Math.exp(-(t - b) / 0.005) : 0), 0) + (t > 0.022 ? 0.6 * Math.exp(-(t - 0.022) / 0.1) : 0);
    const s = f(rand(), 1400, 1.1) * bursts * 0.38 * vel;
    return [s * 0.95, s];
  }, 0.4);
}
function hat(at, vel, open = false) {
  const f = svf("high");
  add(drums, at, open ? 0.35 : 0.12, (t) => {
    const s = f(rand(), 7000) * Math.exp(-t / (open ? 0.14 : 0.035)) * 0.5 * vel;
    return [s * 0.8, s];
  });
}
function shaker(at, vel) {
  const f = svf("band");
  add(drums, at, 0.15, (t) => {
    const s = f(rand(), 6000, 0.7) * Math.min(1, t / 0.012) * Math.exp(-t / 0.05) * 0.55 * vel;
    return [s, s * 0.8];
  });
}
function crash(at) {
  const f = svf("high");
  add(drums, at, 2.6, (t) => {
    const s = f(rand(), 5200) * Math.exp(-t / 0.9) * 0.14;
    return [s, s * 0.9];
  }, 0.3);
}
/** Filtered noise rising over the bar before the drop */
function swell(from, to) {
  const f = svf("band");
  add(drums, from, to - from, (t) => {
    const k = t / (to - from);
    const s = f(rand(), 400 * 15 ** k, 1.2) * k * k * 0.12;
    return [s, s];
  }, 0.5);
}

for (let b = 0; b < bars; b++) {
  for (let x = 0; x < 4; x += 0.25) {
    const at = b * bar + x * beat;
    if (at >= endHit - 1e-6) break;
    const groove = at >= drop - 1e-6;
    const lastIntroBar = at >= drop - bar - 1e-6;
    if (groove && mood.kick.includes(x)) kick(at, x === 0 ? 1 : 0.82);
    if (groove && mood.clap.includes(x)) clap(at, 1);
    const vel = 0.75 + 0.25 * Math.abs(rand());
    if (mood.hats === "offbeat" && x % 1 === 0.5 && (groove || lastIntroBar)) hat(at, vel, x === 3.5 && b % 2 === 1);
    if (mood.hats === "sixteenths" && (groove || lastIntroBar)) hat(at, x % 1 === 0.5 ? vel : vel * 0.45);
    if (mood.hats === "shaker" && x % 0.5 === 0 && groove) shaker(at, x % 1 === 0.5 ? vel : vel * 0.55);
  }
}
if (drop > 0) {
  swell(Math.max(0, drop - bar), drop);
  crash(drop);
}
kick(endHit, 1);
crash(endHit);

// Sidechain: chords and bass dip under each kick, the pulse modern tracks breathe with
const pump = new Float32Array(N).fill(1);
for (const at of kicks) {
  const a = Math.round(at * RATE);
  for (let i = 0; i < 0.3 * RATE && a + i < N; i++) pump[a + i] = Math.min(pump[a + i], 1 - mood.pump * Math.exp(-i / RATE / 0.09));
}

/** Freeverb: eight damped combs and four all-passes per side, the right side a little longer for width */
function reverb([inL, inR], room = 0.84, damp = 0.2) {
  const COMBS = [1116, 1188, 1277, 1356, 1422, 1491, 1557, 1617];
  const PASSES = [556, 441, 341, 225];
  return [inL, inR].map((input, side) => {
    const combs = COMBS.map((l) => ({ buf: new Float32Array(l + side * 23), i: 0, store: 0 }));
    const passes = PASSES.map((l) => ({ buf: new Float32Array(l + side * 23), i: 0 }));
    const out = new Float32Array(N);
    for (let n = 0; n < N; n++) {
      const x = input[n] * 0.015;
      let y = 0;
      for (const c of combs) {
        const o = c.buf[c.i];
        c.store = o * (1 - damp) + c.store * damp;
        c.buf[c.i] = x + c.store * room;
        c.i = (c.i + 1) % c.buf.length;
        y += o;
      }
      for (const p of passes) {
        const b = p.buf[p.i];
        p.buf[p.i] = y + b * 0.5;
        p.i = (p.i + 1) % p.buf.length;
        y = b - y;
      }
      out[n] = y * 3;
    }
    return out;
  });
}

/** A dotted-eighth echo bouncing left to right, each repeat darker */
function echo(input, time = 0.75 * beat, feedback = 0.38) {
  const d = Math.round(time * RATE);
  const left = new Float32Array(N);
  const right = new Float32Array(N);
  let lp = 0;
  for (let n = d; n < N; n++) {
    lp += 0.35 * (right[n - d] * feedback + input[n - d] - lp);
    left[n] = lp;
    right[n] = left[n - d] * feedback;
  }
  return [left, right];
}

const [verbL, verbR] = reverb(verbSend);
const [echoL, echoR] = echo(delaySend);
const out = bus();
for (let n = 0; n < N; n++) {
  const p = pump[n];
  for (let c = 0; c < 2; c++) {
    out[c][n] = pads[c][n] * p + bass[c][n] * (0.4 + 0.6 * p) + arps[c][n] * (0.5 + 0.5 * p) + drums[c][n] + (c ? verbR[n] : verbL[n]) * 0.55 + (c ? echoR[n] : echoL[n]) * 0.6;
  }
}

// Level: about -16 dB RMS like a mastered bed, with a soft limiter for the peaks, and a short fade at the very end
let sum = 0;
for (let n = 0; n < N; n++) sum += out[0][n] ** 2 + out[1][n] ** 2;
const gain = 10 ** (-16 / 20) / Math.sqrt(sum / (2 * N));
const fade = Math.round(0.3 * RATE);
for (let c = 0; c < 2; c++) for (let n = 0; n < N; n++) out[c][n] = (Math.tanh(out[c][n] * gain * 1.1) / 1.1) * Math.min(1, (N - n) / fade);

if (file.endsWith(".wav")) writeWav(file, out, RATE);
else {
  const wav = path.join(root, "out", `bed-${process.pid}.wav`);
  writeWav(wav, out, RATE);
  fs.mkdirSync(path.dirname(file), { recursive: true });
  ffmpeg(["-v", "error", "-y", "-i", wav, "-c:a", "libmp3lame", "-q:a", "2", file]);
  fs.rmSync(wav);
}
const beats = [];
for (let t = 0; t <= seconds + 1e-6; t += beat) beats.push(+t.toFixed(3));
fs.writeFileSync(beatsFile, JSON.stringify({ bpm, first: 0, beats, bed: { mood: flags.mood ?? "bright", key: keyName } }));

const probe = ffmpeg(["-i", file, "-af", "loudnorm=print_format=json", "-f", "null", "-"], { check: false });
const lufs = probe.stderr.match(/"input_i"\s*:\s*"([^"]+)"/)?.[1];
console.log(`saved ${path.relative(root, file)}: ${seconds.toFixed(1)} s, ${flags.mood ?? "bright"}, ${bpm} BPM in ${keyName}${lufs ? `, ${lufs} LUFS` : ""}`);

// The cuts should sit on this beat; if they don't yet, the film's length changes once they do, so run again
const onGrid = (film.timeline?.SCENES ?? []).every((s) => Math.abs(s.start / beat - Math.round(s.start / beat)) * beat < 0.5 / 30);
console.log(`In timeline.js: beat: 60 / ${bpm}, offset: 0`);
if (!flags.out) console.log(`In settings.js:  music: "${path.posix.join(film.audio, "music.mp3")}"`);
if (film.timeline && !onGrid) console.log("The film's cuts aren't on this beat yet. Set the beat in timeline.js, then run this again so the bed ends with the film.");
