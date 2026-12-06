// Version 2 (light). 8–11.5 s. The breath before the reveal: "What if your content… just happened?" rises softly over a riser,
// then on the silent last beat the words fall into one coral dot, the dot of Prodo's logo.
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { BEAT, FPS } from "../timeline.js";
import { LIGHT, FONT, IN, MARK } from "../../theme";
import { CLAMP, prog, SpokenWords } from "../../../../engine/motion";
import { Sfx, useScene } from "../../../../engine/film";

export function What() {
  const f = useCurrentFrame();
  const S = useScene("what");
  const words = S.words();
  const lastBeat = S.frames - Math.round(BEAT * FPS);

  // The words fall into the dot over the last beat
  const fall = prog(f, lastBeat - 2, 10, IN);
  const dot = prog(f, lastBeat + 2, 8);
  const pulse = interpolate(f, [S.frames - 5, S.frames], [1, 1.6], CLAMP);
  const orb = interpolate(f, [0, lastBeat], [0.55, 1.15], CLAMP);

  return (
    <AbsoluteFill style={{ fontFamily: FONT, alignItems: "center", justifyContent: "center" }}>
      {/* A soft light gathering in the middle */}
      <div style={{ position: "absolute", width: 900, height: 900, borderRadius: 999, background: "radial-gradient(circle, rgba(47,69,197,0.16) 0%, rgba(47,69,197,0) 65%)", transform: `scale(${orb * (1 - fall * 0.8)})` }} />

      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 10, opacity: 1 - fall, transform: `scale(${1 - fall * 0.97})`, filter: fall > 0.02 ? `blur(${fall * 16}px)` : undefined }}>
        <SpokenWords words={words.slice(0, 4)} rise={24} style={{ fontSize: 92, fontWeight: 700, letterSpacing: "-0.04em", color: "rgba(21,23,28,0.85)" }} />
        <SpokenWords words={words.slice(4)} rise={24} style={{ fontSize: 132, fontWeight: 800, letterSpacing: "-0.05em", color: LIGHT.accent }} />
      </div>

      {/* The coral dot the next scene's logo grows from */}
      {dot > 0 && (
        <div style={{ position: "absolute", width: 30, height: 30, borderRadius: 999, background: MARK.accent, boxShadow: `0 0 ${40 * pulse}px ${12 * pulse}px rgba(255,122,89,0.55)`, transform: `scale(${dot * pulse})` }} />
      )}

      {/* The riser ends exactly on the cut to the drop */}
      <Sfx at={S.frames - 99} name="riser" volume={0.55} />
      <Sfx at={lastBeat} name="k-pluck_001" volume={0.4} />
    </AbsoluteFill>
  );
}
