// Voice notes that clean themselves. Leo's long note plays; its silent stretches light up as "Pauses" and close
// up, the noise spikes light up red and flatten, the length drops from 2:14 to 1:31, and a one-line summary types
// itself on top.
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { Check, Mic, Pause, Sparkles } from "lucide-react";
import { SceneShell } from "../../../kit/SceneShell";
import { CLAMP, mix, prog, spr, typed } from "../../../engine/motion";
import { Sfx, useScene } from "../../../engine/film";
import { C, FONT, UI } from "../theme";
import { Avatar, Grow, Pill, waveBars } from "../ui";

const N = 78;
const QUIET: [number, number][] = [[13, 22], [38, 48], [60, 67]];
const LOUD = [7, 29, 30, 53, 72];
const BARS = waveBars("leo-villa", N, { quiet: QUIET, loud: LOUD });
const BW = 9;
const BG = 6;
const HEIGHT = 120;
const SUMMARY = "Villa's booked. We leave Friday, 6 AM.";

const isQuiet = (i: number) => QUIET.some(([a, b]) => i >= a && i < b);
const clock = (s: number) => `${Math.floor(s / 60)}:${String(Math.round(s % 60)).padStart(2, "0")}`;

export function VoiceNotes() {
  const f = useCurrentFrame();
  const S = useScene("voice");
  const cleanAt = S.word(2);
  const pausesAt = S.word(5);
  const noiseAt = S.word(8);
  const goneAt = S.word(11);
  const summaryAt = S.word(14);
  const markPause = prog(f, pausesAt - 2, 10) * (1 - prog(f, pausesAt + 16, 8));
  const collapse = prog(f, pausesAt + 12, 16);
  const markNoise = prog(f, noiseAt - 2, 10) * (1 - prog(f, goneAt - 2, 8));
  const flatten = prog(f, goneAt - 4, 12);
  const sweep = interpolate(f, [cleanAt, cleanAt + 26], [-0.05, 1.05], CLAMP);
  const seconds = interpolate(f, [pausesAt + 12, pausesAt + 28, goneAt - 4, goneAt + 8], [134, 108, 108, 91], CLAMP);
  const progress = interpolate(f, [0, S.frames], [0.05, 0.42]);
  const grow = prog(f, S.word(12) - 2, 14);
  const done = spr(f, goneAt + 2, { damping: 11, stiffness: 240 });

  // Each bar's place: quiet bars shrink to nothing as the pauses close
  let x = 0;
  const bars = BARS.map((h, i) => {
    const k = isQuiet(i) ? 1 - collapse : 1;
    const loud = LOUD.includes(i);
    const height = loud ? mix(h, 0.42 + 0.1 * Math.sin(i), flatten) : h;
    const bar = { x, w: BW * k, h: height, quiet: isQuiet(i), loud };
    x += (BW + BG) * k;
    return bar;
  });
  const width = x - BG;

  return (
    <SceneShell enter="whipL" leave="zoom" inFrames={10} outFrames={10} drift={0.03}>
      <AbsoluteFill style={{ fontFamily: FONT, display: "flex", alignItems: "center", justifyContent: "center" }}>
        <div style={{ display: "flex", flexDirection: "column", gap: 22, alignItems: "flex-start", transform: "scale(1.12)" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 14, fontSize: 30, fontWeight: 700, color: C.soft }}>
            <Avatar who="leo" size={44} /> Leo · voice message
          </div>
          <div style={{ padding: "34px 40px", borderRadius: 40, background: "#fff", boxShadow: C.lift, display: "flex", flexDirection: "column" }}>
            {/* The summary, on top */}
            <Grow t={grow} max={160}>
              <div style={{ display: "flex", alignItems: "center", gap: 16, paddingBottom: 26, marginBottom: 26, borderBottom: `2px solid ${UI.line}` }}>
                <span style={{ width: 58, height: 58, borderRadius: 18, background: C.accentSoft, display: "grid", placeItems: "center", flexShrink: 0 }}>
                  <Sparkles size={30} color={C.accent} />
                </span>
                <span style={{ fontSize: 44, fontWeight: 800, letterSpacing: "-0.03em", color: C.ink, minHeight: 54 }}>{typed(SUMMARY, f, S.word(14) - 2, 1.1)}</span>
              </div>
            </Grow>
            <div style={{ display: "flex", alignItems: "center", gap: 30 }}>
              <div style={{ position: "relative" }}>
                <Avatar who="leo" size={96} />
                <span style={{ position: "absolute", right: -4, bottom: -4, width: 38, height: 38, borderRadius: 99, background: UI.tick, display: "grid", placeItems: "center", boxShadow: "0 0 0 4px #fff" }}>
                  <Mic size={20} color="#fff" strokeWidth={2.8} />
                </span>
              </div>
              <span style={{ width: 76, height: 76, borderRadius: 99, background: UI.ink, color: "#fff", display: "grid", placeItems: "center", flexShrink: 0 }}>
                <Pause size={32} fill="currentColor" strokeWidth={0} />
              </span>
              <div style={{ position: "relative", width, height: HEIGHT }}>
                {/* The pauses and the noise, marked */}
                {QUIET.map(([a, b], i) => (
                  <div key={i} style={{ position: "absolute", left: bars[a].x - 5, width: bars[b - 1].x + bars[b - 1].w - bars[a].x + 10, top: -14, bottom: -14, borderRadius: 14, background: `rgba(253,224,71,${0.55 * markPause})`, border: `2px dashed rgba(202,138,4,${markPause})` }} />
                ))}
                {bars.map((b, i) => (
                  <span key={i} style={{ position: "absolute", left: b.x, top: (HEIGHT - Math.max(6, b.h * HEIGHT)) / 2, width: b.w, height: Math.max(6, b.h * HEIGHT), borderRadius: 9, background: b.loud && markNoise > 0 ? `rgba(239,68,68,${0.5 + 0.5 * markNoise})` : i / N < progress ? "#4a9eff" : "#C9CDD4", opacity: b.w < 1 ? 0 : 1 }} />
                ))}
                {LOUD.map((i) => (
                  <span key={i} style={{ position: "absolute", left: bars[i].x - 14, top: -14, width: 37, height: HEIGHT + 28, borderRadius: 12, border: `3px solid rgba(239,68,68,${markNoise})` }} />
                ))}
                {/* The cleaner's sweep */}
                {sweep > 0 && sweep < 1 && <div style={{ position: "absolute", left: sweep * width - 3, top: -30, bottom: -30, width: 6, borderRadius: 6, background: C.accent, boxShadow: "0 0 24px 6px rgba(63,91,255,0.45)" }} />}
              </div>
              <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-end", gap: 8, minWidth: 150 }}>
                <span style={{ fontSize: 52, fontWeight: 800, letterSpacing: "-0.03em", fontVariantNumeric: "tabular-nums", color: seconds < 134 ? C.accent : C.ink }}>{clock(seconds)}</span>
                {f >= goneAt && (
                  <span style={{ transform: `scale(${done})` }}>
                    <Pill tone="green" size={18} icon={<Check size={18} strokeWidth={3} />}>Clean</Pill>
                  </span>
                )}
              </div>
            </div>
          </div>
          {/* What's being fixed, named under the card */}
          <div style={{ position: "relative", height: 60, display: "flex", gap: 16 }}>
            <span style={{ opacity: prog(f, pausesAt - 2, 10), transform: `translateY(${mix(20, 0, prog(f, pausesAt - 2, 10))}px)` }}>
              <Pill tone="soft" size={24} style={{ background: collapse >= 1 ? UI.greenSoft : "#FEF9C3", color: collapse >= 1 ? UI.green : "#A16207" }} icon={collapse >= 1 ? <Check size={22} strokeWidth={3} /> : undefined}>Pauses {collapse >= 1 ? "cut" : ""}</Pill>
            </span>
            <span style={{ opacity: prog(f, noiseAt - 2, 10), transform: `translateY(${mix(20, 0, prog(f, noiseAt - 2, 10))}px)` }}>
              <Pill tone="soft" size={24} style={{ background: flatten >= 1 ? UI.greenSoft : "#FDECEC", color: flatten >= 1 ? UI.green : UI.redDeep }} icon={flatten >= 1 ? <Check size={22} strokeWidth={3} /> : undefined}>Background noise {flatten >= 1 ? "gone" : ""}</Pill>
            </span>
          </div>
        </div>

        <Sfx at={cleanAt} name="shimmer" volume={0.5} />
        <Sfx at={pausesAt - 2} name="k-select_003" volume={0.6} />
        <Sfx at={pausesAt + 12} name="k-minimize_004" volume={0.8} />
        <Sfx at={noiseAt - 2} name="k-glitch_001" volume={0.7} />
        <Sfx at={goneAt - 4} name="switch" volume={0.6} />
        <Sfx at={goneAt + 2} name="k-confirmation_004" volume={0.7} />
        <Sfx at={S.word(12) - 2} name="pop" volume={0.6} />
        {Array.from({ length: 12 }, (_, i) => (
          <Sfx key={i} at={S.word(14) - 2 + i * 3.5} name={`key-${(i % 6) + 1}`} volume={0.5} />
        ))}
        <Sfx at={S.frames - 10} name="whoosh" volume={0.5} />
      </AbsoluteFill>
    </SceneShell>
  );
}
