// 11.5–15.9 s. The drop. The coral dot grows into Prodo's tile, the P draws itself, the wordmark slides out
// ("Meet Prodo."), the tagline follows, then a whip pan into the product.
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { DARK, FONT, IN, OUT } from "../theme";
import { BlurX, CLAMP, mix, prog, spr } from "../../../engine/motion";
import { Sfx, useScene } from "../../../engine/film";
import { LogoMark } from "../ui/kit";
import { Flash } from "../ui/Backdrop";

const TILE = 240;
/** Where the coral dot sits inside the tile (the mark's 32-unit grid scaled to the tile) */
const DOT = (23.5 / 32) * TILE;
const GAP = 64;
const WORD_W = 600;

const SPARKS = Array.from({ length: 30 }, (_, i) => ({ a: (i / 30) * Math.PI * 2 + ((i * 7919) % 13) / 40, len: 30 + ((i * 31) % 4) * 16, speed: 0.7 + ((i * 17) % 7) / 10, coral: i % 5 === 0 }));

export function Meet() {
  const f = useCurrentFrame();
  const S = useScene("meet");
  const slide = S.word(0) - 1;

  // The tile grows out of the dot (which starts where the last scene left it, dead centre)
  const grow = spr(f, 0, { damping: 13, stiffness: 140, mass: 0.9 });
  const draw = prog(f, 3, 16);
  const glow = interpolate(f, [0, 6, 30], [1, 1, 0.25], CLAMP);
  // Then it slides left to make room for "Prodo"
  const side = prog(f, slide, 18);
  const lockupLeft = 960 - (TILE + GAP + WORD_W) / 2;
  const alone = { x: 960 - TILE / 2, y: 540 - TILE / 2 };
  const start = { x: 960 - DOT, y: 540 - DOT };
  const tx = mix(mix(start.x, alone.x, Math.min(1, grow)), lockupLeft, side);
  const ty = mix(start.y, alone.y, Math.min(1, grow));
  const word = prog(f, slide + 4, 18);

  const push = interpolate(f, [0, S.frames], [1, 1.06], CLAMP);
  const whip = prog(f, S.frames - 10, 10, IN);
  const tagWords = ["Your", "content", "team,", "on", "autopilot."];

  return (
    <AbsoluteFill style={{ fontFamily: FONT }}>
      <BlurX amount={whip * 90} style={{ transform: `translateX(${-2300 * whip * whip}px) scale(${push})` }}>
        {/* Light rays from the reveal */}
        <div style={{ position: "absolute", left: 960 - 900, top: 540 - 900, width: 1800, height: 1800, borderRadius: 999, background: "repeating-conic-gradient(from 0deg, rgba(141,156,247,0.16) 0deg 4deg, transparent 4deg 18deg)", opacity: interpolate(f, [0, 4, 50], [0, 0.9, 0], CLAMP), transform: `rotate(${f * 0.35}deg) scale(${mix(0.4, 1.1, prog(f, 0, 40))})`, maskImage: "radial-gradient(circle, black 0%, transparent 60%)", WebkitMaskImage: "radial-gradient(circle, black 0%, transparent 60%)" }} />

        {/* Shockwave */}
        {f < 28 && (
          <div style={{ position: "absolute", left: 960 - 150, top: 540 - 150, width: 300, height: 300, borderRadius: 999, border: "3px solid rgba(255,255,255,0.8)", opacity: 1 - prog(f, 0, 26), transform: `scale(${mix(0.2, 5.5, prog(f, 0, 26))})` }} />
        )}

        {/* Sparks */}
        {SPARKS.map((s, i) => {
          const t = prog(f, 0, 30 / s.speed);
          if (t >= 1) return null;
          const d = 70 + 640 * t;
          return (
            <div
              key={i}
              style={{
                position: "absolute",
                left: 960 + Math.cos(s.a) * d,
                top: 540 + Math.sin(s.a) * d,
                width: s.len * (1 - t * 0.6),
                height: 3,
                borderRadius: 3,
                background: s.coral ? "#ff7a59" : i % 2 ? "#ffffff" : DARK.accent,
                opacity: 1 - t,
                transform: `rotate(${(s.a * 180) / Math.PI}deg)`,
                transformOrigin: "0 50%",
              }}
            />
          );
        })}

        {/* The mark */}
        <div style={{ position: "absolute", left: tx, top: ty, width: TILE, height: TILE, transform: `scale(${Math.max(0.12, grow)})`, transformOrigin: `${DOT}px ${DOT}px`, filter: "drop-shadow(0 30px 60px rgba(0,0,0,0.6))" }}>
          <LogoMark size={TILE} draw={draw} glow={glow} />
        </div>

        {/* "Prodo" slides out from behind the tile */}
        <div style={{ position: "absolute", left: lockupLeft + TILE + GAP, top: 540 - 118, height: 236, display: "flex", alignItems: "center", clipPath: `inset(-20% ${100 - word * 100}% -20% 0)` }}>
          <span style={{ fontSize: 214, fontWeight: 800, letterSpacing: "-0.045em", color: DARK.ink, transform: `translateX(${mix(-120, 0, word)}px)`, lineHeight: 1 }}>Prodo</span>
        </div>

        {/* Tagline */}
        <div style={{ position: "absolute", top: 790, left: 0, right: 0, display: "flex", justifyContent: "center", gap: "0.26em", fontSize: 58, fontWeight: 700, letterSpacing: "-0.03em" }}>
          {tagWords.map((w, i) => {
            const t = prog(f, slide + 30 + i * 4, 14, OUT);
            return (
              <span key={i} style={{ display: "inline-block", color: i >= 3 ? DARK.accent : DARK.soft, opacity: t, transform: `translateY(${mix(30, 0, t)}px)`, filter: t < 0.98 ? `blur(${(1 - t) * 8}px)` : undefined }}>
                {w}
              </span>
            );
          })}
        </div>
      </BlurX>

      <Flash at={0} dur={14} color="#c9d1ff" strength={0.9} />
      <Sfx at={0} name="impact" volume={0.95} />
      <Sfx at={0} name="subdrop" volume={0.55} />
      <Sfx at={14} name="shimmer" volume={0.35} />
      <Sfx at={slide - 2} name="whoosh" volume={0.55} />
      <Sfx at={S.frames - 8} name="whip" volume={0.6} />
    </AbsoluteFill>
  );
}
