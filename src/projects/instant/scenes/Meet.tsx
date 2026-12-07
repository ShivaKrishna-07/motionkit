// The drop. The ink dot left by the last scene springs into Instant's logo with a burst of light, the bolt draws
// itself, the name wipes in beside it, and the promise rises word by word. On "nobody gets left out" the crew
// comes back together, Sofía rising into the middle with a ring and a tick.
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { Check } from "lucide-react";
import { SceneShell } from "../../../kit/SceneShell";
import { CLAMP, css, enter, mix, OUT, prog, spr } from "../../../engine/motion";
import { Sfx, useScene } from "../../../engine/film";
import { C, FONT, UI } from "../theme";
import { Avatar, Bloom, CREW, LogoMark } from "../ui";

const SIZE = 116;
const STEP = 150;

export function Meet() {
  const f = useCurrentFrame();
  const S = useScene("meet");
  const words = S.words();
  const nameAt = S.word(1);
  const nobodyAt = S.word(6);
  const backAt = S.word(7);
  const outAt = S.word(9);
  const pop = spr(f, 0, { damping: 11, stiffness: 170 });
  const draw = prog(f, 0, 16);
  const glow = interpolate(f, [0, 10, 40], [1.6, 1, 0.7], CLAMP);
  const wipe = prog(f, nameAt - 2, 16);
  const lift = prog(f, S.word(2) - 8, 20);
  const shine = interpolate(f, [nameAt + 6, nameAt + 30], [-40, 140], CLAMP);
  const back = spr(f, backAt, { damping: 13, stiffness: 150 });

  return (
    <SceneShell enter="none" leave="whipL" outFrames={9} drift={0.04}>
      <AbsoluteFill style={{ fontFamily: FONT }}>
        {/* The lockup: logo, then the name wiping in beside it */}
        <div style={{ position: "absolute", left: 0, right: 0, top: 540 - 110, display: "flex", justifyContent: "center", transform: `translateY(${mix(0, -230, lift)}px) scale(${mix(1, 0.74, lift)})` }}>
          <div style={{ display: "flex", alignItems: "center", gap: 40 * wipe }}>
            <div style={{ transform: `scale(${mix(0.55, 1, pop)})` }}>
              <LogoMark size={220} draw={draw} glow={glow} />
            </div>
            <div style={{ maxWidth: wipe * 720, overflow: "hidden", position: "relative" }}>
              <span style={{ display: "block", fontSize: 210, fontWeight: 800, letterSpacing: "-0.055em", lineHeight: 1.05, color: C.ink, whiteSpace: "nowrap", paddingRight: 12, transform: `translateX(${mix(-60, 0, wipe)}px)` }}>Instant</span>
              <span style={{ position: "absolute", inset: 0, background: `linear-gradient(100deg, transparent ${shine - 20}%, rgba(255,255,255,0.85) ${shine}%, transparent ${shine + 20}%)`, mixBlendMode: "screen" }} />
            </div>
          </div>
        </div>

        {/* The drop: rings of light out from the logo */}
        {[0, 5, 10].map((d) => {
          const t = prog(f, d, 26);
          if (t <= 0 || t >= 1) return null;
          const r = mix(120, 900, t);
          return <div key={d} style={{ position: "absolute", left: 960 - r, top: 540 - r, width: 2 * r, height: 2 * r, borderRadius: 999, border: `${mix(10, 2, t)}px solid rgba(63,91,255,${0.5 * (1 - t)})` }} />;
        })}

        {/* The promise */}
        <div style={{ position: "absolute", left: 0, right: 0, top: 500, display: "flex", justifyContent: "center", columnGap: "0.25em", fontSize: 68, fontWeight: 800, letterSpacing: "-0.045em", color: C.ink }}>
          {words.slice(2).map((w, i) => {
            const k = i + 2;
            const accent = k >= 6;
            return (
              <span key={k} style={{ display: "inline-block", ...css(enter(f, S.word(k), { y: 36, dur: 13 })), color: accent ? C.accent : undefined }}>
                {w.word}
              </span>
            );
          })}
        </div>

        {/* The crew, back together */}
        {CREW.map((w, slot) => {
          const x = 960 - (6 * SIZE + 5 * (STEP - SIZE)) / 2 + slot * STEP;
          if (w === "sofia") {
            return (
              <div key={w} style={{ position: "absolute", left: x, top: 700 + (1 - back) * 260, opacity: Math.min(1, back * 2), transform: `scale(${mix(0.7, 1, back)})` }}>
                <Avatar who={w} size={SIZE} ring={C.accent} />
                <span style={{ position: "absolute", right: -8, bottom: -4, width: 42, height: 42, borderRadius: 99, background: UI.green, display: "grid", placeItems: "center", boxShadow: "0 0 0 4px #fff", transform: `scale(${spr(f, outAt, { damping: 10, stiffness: 260 })})` }}>
                  <Check size={24} color="#fff" strokeWidth={3.4} />
                </span>
              </div>
            );
          }
          const side = slot < 2 ? -1 : 1;
          const t = spr(f, nobodyAt + Math.abs(slot - 2.5) * 3, { damping: 14, stiffness: 190 });
          const hop = outAt <= f ? Math.sin(prog(f, outAt + slot * 2, 12, OUT) * Math.PI) * -14 : 0;
          return <Avatar key={w} who={w} size={SIZE} style={{ position: "absolute", left: x + side * (1 - t) * 260, top: 700 + hop, opacity: Math.min(1, t * 2) }} />;
        })}

        <Bloom at={0} dur={16} strength={0.5} />
        <Sfx at={0} name="impact" volume={0.18} />
        <Sfx at={0} name="subdrop" volume={0.3} />
        <Sfx at={nameAt - 2} name="shimmer" volume={0.5} />
        <Sfx at={nobodyAt} name="swoosh" volume={0.45} />
        <Sfx at={backAt} name="k-maximize_008" volume={0.8} />
        <Sfx at={outAt} name="k-confirmation_004" volume={0.8} />
        <Sfx at={S.frames - 10} name="whip" volume={0.6} />
      </AbsoluteFill>
    </SceneShell>
  );
}
