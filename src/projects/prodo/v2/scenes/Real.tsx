// Version 2 (light). 45.2–52.4 s. "Real ads. For real brands." The camera pulls back from one ad into a tilted wall of real ads Prodo
// made for five businesses (fashion, sneakers, interiors, tech), then three phones rise playing real Prodo videos.
import { AbsoluteFill, Img, interpolate, Sequence, useCurrentFrame } from "remotion";
import { Video } from "@remotion/media";
import { LIGHT, FONT, IN, OUT } from "../../theme";
import { BlurX, CLAMP, mix, prog, spr, Stage } from "../../../../engine/motion";
import { Sfx, useScene } from "../../../../engine/film";
import { asset } from "../../asset";

const ADS = ["076", "029", "011", "078", "030", "019", "080", "031", "038", "083", "026", "003", "091", "035", "020", "093", "053", "006", "077", "032", "049", "079", "082", "090"];
const COL_W = 300;
const IMG_H = 375;
const GAP = 22;
const COLS = 7;
const PER_COL = 8;
const COL_LEN = PER_COL * (IMG_H + GAP);

const PHONES = [
  { video: "videos/016.mp4", label: "Sneakers", x: 1010 },
  { video: "videos/056.mp4", label: "Fashion", x: 1345 },
  { video: "videos/017.mp4", label: "Interiors", x: 1680 },
];

function Phone({ video, label, x, at, f }: { video: string; label: string; x: number; at: number; f: number }) {
  // Apple-style rise: tilted back and low, settling upright
  const t = prog(f, at, 40, (v) => 1 - Math.pow(1 - v, 3));
  const chip = prog(f, at + 26, 12);
  if (f < at) return null;
  return (
    <div style={{ position: "absolute", left: x - 150, top: 640 - 310, width: 300, perspective: 1400 }}>
      <div style={{ transform: `translateY(${mix(560, 0, t)}px) rotateX(${mix(38, 4, t)}deg) rotateY(-10deg) scale(${mix(0.8, 1, t)})`, transformOrigin: "50% 100%", opacity: Math.min(1, t * 3) }}>
        <div style={{ width: 300, height: 620, borderRadius: 54, background: "#0b0c10", padding: 10, boxShadow: "0 50px 100px rgba(21,23,28,0.32), 0 0 0 1.5px rgba(255,255,255,0.14) inset" }}>
          <div style={{ position: "relative", width: 280, height: 600, borderRadius: 44, overflow: "hidden", background: "#000" }}>
            <Sequence from={at} layout="none">
              <Video src={asset(video)} muted objectFit="cover" style={{ width: 280, height: 600 }} />
            </Sequence>
            <div style={{ position: "absolute", top: 12, left: 100, width: 80, height: 24, borderRadius: 99, background: "#000" }} />
            <div style={{ position: "absolute", inset: 0, background: "linear-gradient(125deg, rgba(255,255,255,0.12) 0%, rgba(255,255,255,0) 35%)" }} />
          </div>
        </div>
      </div>
      <div style={{ display: "flex", justifyContent: "center", marginTop: 26, opacity: chip, transform: `translateY(${mix(14, 0, chip)}px)` }}>
        <span style={{ padding: "9px 18px", borderRadius: 999, background: "#ffffff", border: "1px solid rgba(21,23,28,0.08)", boxShadow: "0 8px 20px rgba(21,23,28,0.10)", color: LIGHT.ink, fontSize: 19, fontWeight: 700 }}>{label}</span>
      </div>
    </div>
  );
}

export function Real() {
  const f = useCurrentFrame();
  const S = useScene("real");
  const words = S.words();
  const phonesAt = S.end() + 6;

  // Pull back from one ad into the whole wall
  const pull = prog(f, 0, 30, OUT);
  const whip = prog(f, S.frames - 10, 10, IN);
  const shrink = prog(f, phonesAt - 8, 18, OUT);

  return (
    <AbsoluteFill style={{ fontFamily: FONT }}>
      <BlurX amount={whip * 90} style={{ transform: `translateX(${-2300 * whip * whip}px)` }}>
        <Stage rx={mix(0, 24, pull)} rz={mix(0, -11, pull)} ry={mix(0, 6, pull)} scale={mix(2.6, 1.2, pull)} y={mix(0, -40, pull)} perspective={2000}>
          {Array.from({ length: COLS }, (_, c) => {
            const dir = c % 2 === 0 ? -1 : 1;
            const offset = (((c * 211 + dir * f * 1.7) % COL_LEN) + COL_LEN) % COL_LEN;
            const left = (1920 - (COLS * COL_W + (COLS - 1) * GAP)) / 2 + c * (COL_W + GAP);
            // Three cycles stacked, starting above the frame, so the column covers it at every scroll position
            const list = Array.from({ length: PER_COL * 3 }, (_, k) => ADS[(c * 3 + (k % PER_COL)) % ADS.length]);
            return (
              <div key={c} style={{ position: "absolute", left, top: -COL_LEN - offset - 200, width: COL_W, display: "flex", flexDirection: "column", gap: GAP }}>
                {list.map((id, k) => (
                  <Img key={k} src={asset(`ads/${id}.jpg`)} style={{ width: COL_W, height: IMG_H, objectFit: "cover", borderRadius: 16, boxShadow: "0 18px 36px rgba(21,23,28,0.18)" }} />
                ))}
              </div>
            );
          })}
        </Stage>

        {/* Shade for the words */}
        <AbsoluteFill style={{ background: "linear-gradient(90deg, rgba(245,246,248,0.97) 0%, rgba(245,246,248,0.88) 36%, rgba(245,246,248,0.35) 68%, rgba(245,246,248,0.1) 100%)", opacity: interpolate(f, [8, 22], [0, 1], CLAMP) }} />
        <AbsoluteFill style={{ background: "radial-gradient(120% 90% at 50% 50%, transparent 60%, rgba(21,23,28,0.16) 100%)" }} />

        {/* Real ads. For real brands. */}
        <div style={{ position: "absolute", left: 150, top: 300, transformOrigin: "0 0", transform: `translateY(${-150 * shrink}px) scale(${mix(1, 0.6, shrink)})`, display: "flex", flexDirection: "column", gap: 6 }}>
          {[words.slice(0, 2), words.slice(2)].map((line, li) => (
            <div key={li} style={{ display: "flex", gap: 40 }}>
              {line.map((w, i) => {
                const idx = li === 0 ? i : i + 2;
                const t = spr(f, Math.round(w.start * 30) - 1, { damping: 15, stiffness: 260, mass: 0.8 });
                const accent = idx === 0 || idx === 3;
                return (
                  <span key={i} style={{ display: "inline-block", fontSize: 168, fontWeight: 800, letterSpacing: "-0.055em", lineHeight: 1.02, color: accent ? LIGHT.accent : LIGHT.ink, opacity: Math.min(1, t * 2), transform: `translateY(${mix(60, 0, t)}px) scale(${mix(1.15, 1, t)})`, textShadow: "0 6px 30px rgba(245,246,248,0.9)" }}>
                    {w.word}
                  </span>
                );
              })}
            </div>
          ))}
          <span style={{ fontSize: 30, fontWeight: 600, color: LIGHT.soft, marginTop: 18, opacity: prog(f, phonesAt + 4, 14), transform: `translateY(${mix(16, 0, prog(f, phonesAt + 4, 14))}px)` }}>
            Made by Prodo for fashion, sneaker, interiors and tech brands.
          </span>
        </div>

        {PHONES.map((p, i) => (
          <Phone key={p.video} {...p} at={phonesAt + i * 8} f={f} />
        ))}
      </BlurX>

      <Sfx at={0} name="swoosh" volume={0.5} />
      <Sfx at={Math.round(words[0].start * 30) - 1} name="k-drop_002" volume={0.4} />
      <Sfx at={Math.round(words[2].start * 30) - 1} name="k-drop_003" volume={0.4} />
      {PHONES.map((_, i) => (
        <Sfx key={i} at={phonesAt + i * 8 + 14} name={i === 1 ? "pop" : "shutter-modern"} volume={0.3} />
      ))}
      <Sfx at={S.frames - 8} name="whip" volume={0.6} />
    </AbsoluteFill>
  );
}
