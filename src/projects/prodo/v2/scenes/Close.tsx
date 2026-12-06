// Version 2 (light). 61.6–67.8 s. On the music's final hit: the logo again, "Prodo. Your content team, on autopilot.", the five
// things it does, and the first step to take.
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { ArrowRight } from "lucide-react";
import { LIGHT, FONT, OUT } from "../../theme";
import { CLAMP, mix, prog, spr } from "../../../../engine/motion";
import { Sfx, useScene } from "../../../../engine/film";
import { LogoMark } from "../../ui/kit";
import { Bloom } from "../../ui/Backdrop";

const TILE = 190;
const GAP = 54;
const WORD_W = 470;
const DOES = ["Plans", "Creates", "Posts", "Learns"];

export function Close() {
  const f = useCurrentFrame();
  const S = useScene("close");
  const words = S.words();
  const prodoAt = S.word(0);
  const lastWord = S.word(words.length - 1);

  const pop = spr(f, 0, { damping: 13, stiffness: 150, mass: 0.9 });
  const draw = prog(f, 2, 14);
  const word = prog(f, 5, 18);
  const glow = interpolate(f, [prodoAt - 2, prodoAt + 4, prodoAt + 24], [0.2, 1, 0.25], CLAMP);
  const push = interpolate(f, [0, S.frames], [1, 1.05], CLAMP);
  const doesAt = lastWord + 18;
  const ctaAt = doesAt + 22;
  const fade = prog(f, S.frames - 14, 14, (t) => t);
  const left = 960 - (TILE + GAP + WORD_W) / 2;

  return (
    <AbsoluteFill style={{ fontFamily: FONT, transform: `scale(${push})`, opacity: 1 - fade }}>
      {/* Light behind the mark */}
      <div style={{ position: "absolute", left: 960 - 700, top: 330 - 700, width: 1400, height: 1400, borderRadius: 999, background: "radial-gradient(circle, rgba(47,69,197,0.14) 0%, rgba(47,69,197,0) 60%)", opacity: mix(0.4, 1, glow) }} />

      <div style={{ position: "absolute", left, top: 330 - TILE / 2, width: TILE, height: TILE, transform: `scale(${mix(0.6, 1, pop)})`, opacity: Math.min(1, pop * 2), filter: "drop-shadow(0 30px 50px rgba(21,23,28,0.28))" }}>
        <LogoMark size={TILE} draw={draw} glow={glow} />
      </div>
      <div style={{ position: "absolute", left: left + TILE + GAP, top: 330 - 95, height: 190, display: "flex", alignItems: "center", clipPath: `inset(-20% ${100 - word * 100}% -20% 0)` }}>
        <span style={{ fontSize: 172, fontWeight: 800, letterSpacing: "-0.045em", color: LIGHT.ink, lineHeight: 1, transform: `translateX(${mix(-100, 0, word)}px)` }}>Prodo</span>
      </div>

      {/* Your content team, on autopilot. */}
      <div style={{ position: "absolute", top: 520, left: 0, right: 0, display: "flex", justifyContent: "center", gap: "0.26em", fontSize: 72, fontWeight: 800, letterSpacing: "-0.04em" }}>
        {words.slice(1).map((w, i) => {
          const t = prog(f, Math.round(w.start * 30) - 1, 13, OUT);
          return (
            <span key={i} style={{ display: "inline-block", color: i >= 3 ? LIGHT.accent : LIGHT.ink, opacity: t, transform: `translateY(${mix(34, 0, t)}px) scale(${mix(0.94, 1, t)})`, filter: t < 0.98 ? `blur(${(1 - t) * 8}px)` : undefined }}>
              {w.word}
            </span>
          );
        })}
      </div>

      {/* Plans · Creates · Checks · Publishes · Learns */}
      <div style={{ position: "absolute", top: 668, left: 0, right: 0, display: "flex", justifyContent: "center", alignItems: "center", gap: 22, fontSize: 24, fontWeight: 800, letterSpacing: "0.16em" }}>
        {DOES.map((d, i) => {
          const t = prog(f, doesAt + i * 4, 10);
          const lit = interpolate(f, [doesAt + i * 4, doesAt + i * 4 + 4, doesAt + i * 4 + 16], [0, 1, 0.35], CLAMP);
          return (
            <span key={d} style={{ display: "flex", alignItems: "center", gap: 22, opacity: t }}>
              <span style={{ color: `rgba(21,23,28,${0.4 + 0.6 * lit})`, textShadow: `0 0 ${18 * lit}px rgba(47,69,197,0.45)` }}>{d.toUpperCase()}</span>
              {i < DOES.length - 1 && <span style={{ width: 6, height: 6, borderRadius: 99, background: LIGHT.faint }} />}
            </span>
          );
        })}
      </div>

      {/* The first step */}
      <div style={{ position: "absolute", top: 760, left: 0, right: 0, display: "flex", justifyContent: "center" }}>
        <span style={{ display: "inline-flex", alignItems: "center", gap: 14, padding: "20px 34px", borderRadius: 999, background: LIGHT.accent, color: "#ffffff", fontSize: 30, fontWeight: 800, letterSpacing: "-0.02em", boxShadow: "0 20px 50px rgba(47,69,197,0.35)", opacity: prog(f, ctaAt, 12), transform: `translateY(${mix(30, 0, prog(f, ctaAt, 14, OUT))}px)` }}>
          Start with your website <ArrowRight size={30} strokeWidth={2.6} />
        </span>
      </div>

      <Bloom at={0} dur={16} color="#c9d1ff" strength={0.9} />
      <Sfx at={0} name="impact" volume={0.5} />
      <Sfx at={12} name="shimmer" volume={0.32} />
      <Sfx at={5} name="whoosh" volume={0.4} />
      {DOES.map((_, i) => (
        <Sfx key={i} at={doesAt + i * 4} name="tick" volume={0.14} />
      ))}
      <Sfx at={ctaAt} name="pop" volume={0.32} />
    </AbsoluteFill>
  );
}
