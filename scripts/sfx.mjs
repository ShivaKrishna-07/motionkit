// Makes the film's own sound effects from plain maths (no samples, so they're ours): the logo impact, the
// riser into the drop, typing keys, UI pops, counter ticks, a glitch, swooshes, a success chime, a shimmer
// and a sub drop. Remotion's CC0 whoosh, whip, click, switch, ding and page turn sit beside them.
// Usage: node scripts/sfx.mjs
import fs from "node:fs";
import path from "node:path";

const RATE = 44100;
const dir = path.resolve(import.meta.dirname, "..", "public", "sfx");

let seed = 11;
const rand = () => ((seed = (seed * 16807) % 2147483647) / 2147483647) * 2 - 1;

/** Stereo 16-bit WAV, peak-normalised to -3 dB like Remotion's sounds */
function save(name, L, R = L) {
  // A loop, not Math.max(...spread): long sounds have more samples than the call stack allows
  let peak = 0;
  for (let i = 0; i < L.length; i++) peak = Math.max(peak, Math.abs(L[i]), Math.abs(R[i]));
  peak ||= 1;
  const k = 0.708 / peak;
  const body = Buffer.alloc(L.length * 4);
  for (let i = 0; i < L.length; i++) {
    body.writeInt16LE(Math.round(Math.max(-1, Math.min(1, L[i] * k)) * 32767), i * 4);
    body.writeInt16LE(Math.round(Math.max(-1, Math.min(1, R[i] * k)) * 32767), i * 4 + 2);
  }
  const head = Buffer.alloc(44);
  head.write("RIFF", 0);
  head.writeUInt32LE(36 + body.length, 4);
  head.write("WAVEfmt ", 8);
  head.writeUInt32LE(16, 16);
  head.writeUInt16LE(1, 20);
  head.writeUInt16LE(2, 22);
  head.writeUInt32LE(RATE, 24);
  head.writeUInt32LE(RATE * 4, 28);
  head.writeUInt16LE(4, 32);
  head.writeUInt16LE(16, 34);
  head.write("data", 36);
  head.writeUInt32LE(body.length, 40);
  fs.writeFileSync(path.join(dir, `${name}.wav`), Buffer.concat([head, body]));
  console.log(`${name}.wav ${(L.length / RATE).toFixed(2)} s`);
}

const make = (seconds, fn) => Float32Array.from({ length: Math.round(seconds * RATE) }, (_, i) => fn(i / RATE, i));

/** A sine whose frequency follows f(t), integrated so the sweep is smooth */
function sweep(seconds, f, amp) {
  let phase = 0;
  return make(seconds, (t) => {
    phase += (2 * Math.PI * f(t)) / RATE;
    return Math.sin(phase) * amp(t);
  });
}

/** Band-pass biquad (RBJ) with a centre that can move every sample */
function bandpass(input, centre, q) {
  const out = new Float32Array(input.length);
  let x1 = 0, x2 = 0, y1 = 0, y2 = 0;
  for (let i = 0; i < input.length; i++) {
    const w = (2 * Math.PI * Math.min(centre(i / RATE), RATE * 0.45)) / RATE;
    const alpha = Math.sin(w) / (2 * q);
    const a0 = 1 + alpha;
    const b0 = alpha / a0, b2 = -alpha / a0, a1 = (-2 * Math.cos(w)) / a0, a2 = (1 - alpha) / a0;
    const y = b0 * input[i] + b2 * x2 - a1 * y1 - a2 * y2;
    x2 = x1; x1 = input[i]; y2 = y1; y1 = y;
    out[i] = y;
  }
  return out;
}

const lowpass = (input, cutoff) => {
  const a = 1 - Math.exp((-2 * Math.PI * cutoff) / RATE);
  let y = 0;
  return input.map((x) => (y += a * (x - y)));
};
const highpass = (input, cutoff) => {
  const low = lowpass(input, cutoff);
  return input.map((x, i) => x - low[i]);
};
const mix = (...parts) => {
  const n = Math.max(...parts.map((p) => p.length));
  return Float32Array.from({ length: n }, (_, i) => parts.reduce((s, p) => s + (p[i] ?? 0), 0));
};
const noise = (seconds) => make(seconds, () => rand());

// Logo impact: a sub drop, a punchy body, a bright transient and a dark tail
{
  const sub = sweep(2.6, (t) => 34 + 40 * Math.exp(-t * 9), (t) => Math.exp(-t * 1.6) * Math.min(1, t * 300));
  const body = sweep(0.5, (t) => 60 + 140 * Math.exp(-t * 30), (t) => Math.exp(-t * 9) * 0.8);
  const crack = highpass(make(0.06, (t) => rand() * Math.exp(-t * 90)), 2500);
  const tailL = lowpass(make(2.4, (t) => rand() * Math.exp(-t * 2.2) * 0.35), 900);
  const tailR = lowpass(make(2.4, (t) => rand() * Math.exp(-t * 2.2) * 0.35), 900);
  save("impact", mix(sub, body, crack, tailL), mix(sub, body, crack, tailR));
}

// Riser into the drop: noise through a rising band, a rising tone, swelling, cut dead at the end
{
  const len = 3.3;
  const curve = (t) => Math.pow(t / len, 2.2);
  const air = bandpass(noise(len), (t) => 300 + 7000 * curve(t), 2.2).map((v, i) => v * (0.15 + curve(i / RATE)));
  const tone = sweep(len, (t) => 180 + 900 * curve(t), (t) => 0.25 * curve(t));
  const air2 = bandpass(noise(len), (t) => 320 + 7200 * curve(t), 2.2).map((v, i) => v * (0.15 + curve(i / RATE)));
  save("riser", mix(air, tone), mix(air2, tone));
}

// Typing: six key variants, a short click with a small resonant ping
for (let k = 1; k <= 6; k++) {
  const ping = 1800 + k * 420;
  const key = mix(
    highpass(make(0.05, (t) => rand() * Math.exp(-t * 160)), 1200),
    make(0.05, (t) => Math.sin(2 * Math.PI * ping * t) * Math.exp(-t * 220) * 0.35)
  );
  save(`key-${k}`, key);
}

// UI pop: a soft rounded bubble
save("pop", sweep(0.14, (t) => 320 + 520 * Math.exp(-t * 40), (t) => Math.exp(-t * 34) * Math.min(1, t * 1500)));

// Counter tick: tiny and bright
save("tick", make(0.03, (t) => Math.sin(2 * Math.PI * 3400 * t) * Math.exp(-t * 260)));

// Glitch: stuttered digital bursts at jumping pitches
{
  const g = make(0.42, (t) => {
    const slice = Math.floor(t * 38);
    const on = (slice * 7919) % 5 !== 0;
    const f = 180 + ((slice * 2971) % 9) * 140;
    const square = Math.sign(Math.sin(2 * Math.PI * f * t));
    return on ? (square * 0.5 + rand() * 0.5) * Math.exp(-t * 3) : 0;
  });
  save("glitch", lowpass(g, 6000));
}

// Swoosh: a band of air sweeping up and back down, panned left to right
{
  const len = 0.62;
  const bell = (t) => Math.sin(Math.PI * Math.min(1, t / len)) ** 2;
  const band = bandpass(noise(len), (t) => 500 + 3200 * Math.sin(Math.PI * (t / len)), 1.4).map((v, i) => v * bell(i / RATE));
  save("swoosh", band.map((v, i) => v * (1 - (i / band.length) * 0.7)), band.map((v, i) => v * (0.3 + (i / band.length) * 0.7)));
}

// Success chime: two bell notes, a fifth apart
{
  const bell = (f, start) =>
    make(1.4, (t) => {
      const u = t - start;
      if (u < 0) return 0;
      return [[1, 1, 3.4], [2.01, 0.35, 5], [3.02, 0.12, 7]].reduce((s, [m, a, d]) => s + a * Math.sin(2 * Math.PI * f * m * u) * Math.exp(-u * d), 0) * Math.min(1, u * 600);
    });
  save("chime", mix(bell(1318.5, 0), bell(1975.5, 0.09)));
}

// Shimmer: a spray of high partials, for moments that feel like magic
{
  const parts = Array.from({ length: 14 }, (_, k) => ({ f: 2200 + ((k * 1931) % 4200), at: (k * 0.055) % 0.7, d: 3 + (k % 4) }));
  const s = (pan) => make(1.6, (t) => parts.reduce((sum, p, k) => {
    const u = t - p.at;
    if (u < 0) return sum;
    const side = k % 2 === pan ? 1 : 0.45;
    return sum + side * Math.sin(2 * Math.PI * p.f * u) * Math.exp(-u * p.d) * Math.min(1, u * 300) * 0.2;
  }, 0));
  save("shimmer", s(0), s(1));
}

// Sub drop: a low sine falling away, under big cuts
save("subdrop", sweep(1.4, (t) => 30 + 70 * Math.exp(-t * 3), (t) => Math.exp(-t * 2.4) * Math.min(1, t * 200)));

// Reverse swell: noise that grows and stops dead, leading into a cut
{
  const len = 0.9;
  const sw = lowpass(make(len, (t) => rand() * Math.pow(t / len, 3)), 2600);
  const sw2 = lowpass(make(len, (t) => rand() * Math.pow(t / len, 3)), 2600);
  save("swell", sw, sw2);
}
