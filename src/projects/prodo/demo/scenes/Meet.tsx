// 12.7–16.5 s. The drop: colour floods in (Film.tsx), the coral dot grows into Prodo's tile, "Meet Prodo." and
// the promise underneath, then a whip into the product.
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { FONT, IN, LIGHT, OUT } from "../../theme";
import { BlurX, CLAMP, mix, prog, spr } from "../../../../engine/motion";
import { Sfx, useScene } from "../../../../engine/film";
import { LogoMark } from "../../ui/kit";

const TILE = 240;
const DOT = (23.5 / 32) * TILE;
const GAP = 64;
const WORD_W = 600;
const TAGLINE = ["Your", "social", "media,", "on", "full", "autopilot."];
const SPARKS = Array.from({ length: 30 }, (_, i) => ({ a: (i / 30) * Math.PI * 2 + ((i * 7919) % 13) / 40, len: 30 + ((i * 31) % 4) * 16, speed: 0.7 + ((i * 17) % 7) / 10, kind: i % 5 === 0 ? "coral" : i % 2 ? "ink" : "blue" }));

export function Meet() {
  const f = useCurrentFrame();
  const S = useScene("meet");
  const slide = S.word(0) - 1;
  const grow = spr(f, 0, { damping: 13, stiffness: 140, mass: 0.9 });
  const draw = prog(f, 3, 16);
  const glow = interpolate(f, [0, 6, 30], [1, 1, 0.25], CLAMP);
  const side = prog(f, slide, 18);
  const lockupLeft = 960 - (TILE + GAP + WORD_W) / 2;
  const tx = mix(mix(960 - DOT, 960 - TILE / 2, Math.min(1, grow)), lockupLeft, side);
  const ty = mix(540 - DOT, 470 - TILE / 2, Math.min(1, grow));
  const word = prog(f, slide + 4, 18);
  const whip = prog(f, S.frames - 9, 9, IN);
  const tagAt = S.word(1) + 14;

  return (
    <AbsoluteFill style={{ fontFamily: FONT }}>
      <BlurX amount={whip * 90} style={{ transform: `translateX(${-2300 * whip * whip}px) scale(${interpolate(f, [0, S.frames], [1, 1.05])})` }}>
        <div style={{ position: "absolute", left: 960 - 900, top: 470 - 900, width: 1800, height: 1800, borderRadius: 999, background: "repeating-conic-gradient(from 0deg, rgba(47,69,197,0.10) 0deg 4deg, transparent 4deg 18deg)", opacity: interpolate(f, [0, 4, 50], [0, 1, 0], CLAMP), transform: `rotate(${f * 0.35}deg) scale(${mix(0.4, 1.1, prog(f, 0, 40))})`, maskImage: "radial-gradient(circle, black 0%, transparent 60%)", WebkitMaskImage: "radial-gradient(circle, black 0%, transparent 60%)" }} />
        {SPARKS.map((s, i) => {
          const t = prog(f, 0, 30 / s.speed);
          if (t >= 1) return null;
          const d = 70 + 640 * t;
          return <div key={i} style={{ position: "absolute", left: 960 + Math.cos(s.a) * d, top: 540 + Math.sin(s.a) * d, width: s.len * (1 - t * 0.6), height: 3, borderRadius: 3, background: s.kind === "coral" ? "#ff7a59" : s.kind === "ink" ? LIGHT.ink : LIGHT.accent, opacity: 1 - t, transform: `rotate(${(s.a * 180) / Math.PI}deg)`, transformOrigin: "0 50%" }} />;
        })}
        <div style={{ position: "absolute", left: tx, top: ty, width: TILE, height: TILE, transform: `scale(${Math.max(0.12, grow)})`, transformOrigin: `${DOT}px ${DOT}px`, filter: "drop-shadow(0 30px 50px rgba(21,23,28,0.28))" }}>
          <LogoMark size={TILE} draw={draw} glow={glow} />
        </div>
        <div style={{ position: "absolute", left: lockupLeft + TILE + GAP, top: 470 - 118, height: 236, display: "flex", alignItems: "center", clipPath: `inset(-20% ${100 - word * 100}% -20% 0)` }}>
          <span style={{ fontSize: 214, fontWeight: 800, letterSpacing: "-0.045em", color: LIGHT.ink, transform: `translateX(${mix(-120, 0, word)}px)`, lineHeight: 1 }}>Prodo</span>
        </div>
        <div style={{ position: "absolute", top: 700, left: 0, right: 0, display: "flex", justifyContent: "center", gap: "0.26em", fontSize: 70, fontWeight: 800, letterSpacing: "-0.04em" }}>
          {TAGLINE.map((w, i) => {
            const t = prog(f, tagAt + i * 3, 13, OUT);
            return (
              <span key={i} style={{ display: "inline-block", color: i >= 4 ? LIGHT.accent : LIGHT.ink, opacity: t, transform: `translateY(${mix(30, 0, t)}px)`, filter: t < 0.98 ? `blur(${(1 - t) * 8}px)` : undefined }}>
                {w}
              </span>
            );
          })}
        </div>
      </BlurX>
      <Sfx at={0} name="impact" volume={0.9} />
      <Sfx at={0} name="subdrop" volume={0.5} />
      <Sfx at={14} name="shimmer" volume={0.35} />
      <Sfx at={slide - 2} name="whoosh" volume={0.45} />
      <Sfx at={S.frames - 7} name="whip" volume={0.5} />
    </AbsoluteFill>
  );
}
