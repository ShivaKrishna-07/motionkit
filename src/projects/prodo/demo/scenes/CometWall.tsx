// 43.1–50.0 s. "These are real Comet posts. Every one made by Prodo." The camera pulls back into a tilted wall of
// nothing but Comet's real posts drifting on the diagonal, with one playing in a phone in front.
import { AbsoluteFill, Img, interpolate, Sequence, useCurrentFrame } from "remotion";
import { Video } from "@remotion/media";
import { Sparkles } from "lucide-react";
import { FONT, LIGHT, OUT } from "../../theme";
import { CLAMP, mix, prog, spr, Stage } from "../../../../engine/motion";
import { Sfx, useScene } from "../../../../engine/film";
import { asset } from "../../asset";

const POSTS = ["comet-ad-4f6eb9", "8644e0", "comet-product-3", "comet-ad-34d368", "ffa38c", "comet-carousel", "comet-product-6", "comet-ad-36c19f", "aa40e4", "comet-ad-c9dfea", "comet-product-5", "4d5fe0", "comet-ad-30006e", "comet-product-8", "comet-product-1"];
const COL_W = 280;
const IMG_H = 350;
const GAP = 20;
const COLS = 8;
const PER_COL = 7;
const COL_LEN = PER_COL * (IMG_H + GAP);

export function CometWall() {
  const f = useCurrentFrame();
  const S = useScene("comet");
  const words = S.words();
  const everyAt = S.word(5);
  const madeAt = S.word(7);
  const pull = prog(f, 0, 30, OUT);
  const phone = prog(f, 26, 40, (v) => 1 - Math.pow(1 - v, 3));
  const leave = prog(f, S.frames - 8, 8);

  return (
    <AbsoluteFill style={{ fontFamily: FONT, opacity: 1 - leave * 0.7 }}>
      <Stage rx={mix(0, 22, pull)} rz={mix(0, -10, pull)} ry={mix(0, 6, pull)} scale={mix(2.4, 1.15, pull)} perspective={2000}>
        {Array.from({ length: COLS }, (_, c) => {
          const dir = c % 2 === 0 ? -1 : 1;
          const offset = (((c * 197 + dir * f * 1.8) % COL_LEN) + COL_LEN) % COL_LEN;
          const left = (1920 - (COLS * COL_W + (COLS - 1) * GAP)) / 2 + c * (COL_W + GAP);
          const list = Array.from({ length: PER_COL * 3 }, (_, k) => POSTS[(c * 4 + (k % PER_COL)) % POSTS.length]);
          return (
            <div key={c} style={{ position: "absolute", left, top: -COL_LEN - offset - 200, width: COL_W, display: "flex", flexDirection: "column", gap: GAP }}>
              {list.map((id, k) => (
                <Img key={k} src={asset(`demo/${id}.jpg`)} style={{ width: COL_W, height: IMG_H, objectFit: id.startsWith("comet-product") ? "contain" : "cover", background: "#fff", borderRadius: 16, boxShadow: "0 18px 36px rgba(21,23,28,0.18)" }} />
              ))}
            </div>
          );
        })}
      </Stage>

      {/* A soft light on the left for the words */}
      <AbsoluteFill style={{ background: "linear-gradient(90deg, rgba(245,246,248,0.97) 0%, rgba(245,246,248,0.9) 38%, rgba(245,246,248,0.35) 66%, rgba(245,246,248,0.1) 100%)", opacity: interpolate(f, [8, 22], [0, 1], CLAMP) }} />

      <div style={{ position: "absolute", left: 140, top: 330, display: "flex", flexDirection: "column", gap: 10 }}>
        <div style={{ display: "flex", gap: 30 }}>
          {words.slice(0, 5).map((w, i) => {
            const t = spr(f, Math.round(w.start * 30) - 1, { damping: 15, stiffness: 260, mass: 0.8 });
            if (i < 2) return null;
            return (
              <span key={i} style={{ fontSize: 120, fontWeight: 800, letterSpacing: "-0.055em", lineHeight: 1, color: i === 3 ? LIGHT.ink : LIGHT.ink, opacity: Math.min(1, t * 2), transform: `translateY(${mix(50, 0, t)}px)` }}>
                {i === 2 ? "Real" : i === 3 ? "Comet" : "posts."}
              </span>
            );
          })}
        </div>
        <div style={{ display: "flex", gap: 22, fontSize: 70, fontWeight: 800, letterSpacing: "-0.045em" }}>
          {["Every", "one", "made", "by", "Prodo."].map((w, i) => {
            const t = prog(f, everyAt + i * 4, 12, OUT);
            return (
              <span key={w} style={{ display: "inline-block", color: i === 4 ? LIGHT.accent : LIGHT.ink, opacity: t, transform: `translateY(${mix(30, 0, t)}px)`, filter: t < 0.98 ? `blur(${(1 - t) * 8}px)` : undefined }}>
                {w}
              </span>
            );
          })}
        </div>
      </div>

      {/* One playing, in a phone */}
      <div style={{ position: "absolute", left: 1330, top: 170, width: 340, perspective: 1400, opacity: Math.min(1, phone * 3) }}>
        <div style={{ transform: `translateY(${mix(560, 0, phone)}px) rotateX(${mix(36, 4, phone)}deg) rotateY(-10deg) scale(${mix(0.8, 1, phone)})`, transformOrigin: "50% 100%" }}>
          <div style={{ width: 340, height: 700, borderRadius: 56, background: "#0b0c10", padding: 11, boxShadow: "0 50px 100px rgba(21,23,28,0.35)" }}>
            <div style={{ width: 318, height: 678, borderRadius: 46, overflow: "hidden", background: "#000" }}>
              <Sequence from={26} layout="none">
                <Video src={asset("demo/8644e0.mp4")} muted objectFit="cover" style={{ width: 318, height: 678 }} />
              </Sequence>
            </div>
          </div>
        </div>
        <div style={{ position: "absolute", left: -90, bottom: 120, display: "flex", alignItems: "center", gap: 8, padding: "12px 18px", borderRadius: 16, background: "#fff", boxShadow: LIGHT.lift, fontSize: 19, fontWeight: 800, color: LIGHT.ink, opacity: prog(f, madeAt, 8), transform: `scale(${mix(1.25, 1, prog(f, madeAt, 10, OUT))})` }}>
          <Sparkles size={20} color={LIGHT.accent} /> Made by Prodo
        </div>
      </div>

      <Sfx at={0} name="swoosh" volume={0.6} />
      <Sfx at={S.word(2) - 1} name="k-drop_002" volume={0.5} />
      <Sfx at={44} name="shutter-modern" volume={0.5} />
      <Sfx at={madeAt} name="shimmer" volume={0.5} />
    </AbsoluteFill>
  );
}
