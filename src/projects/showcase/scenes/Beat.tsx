// "Every cut lands on the beat.": this film's real scenes as blocks on its beat grid, dropping in one per beat,
// the bar lines flashing on every beat and the tempo counting up. This scene's own block is lit.
import { interpolate, useCurrentFrame } from "remotion";
import { useScene, Sfx } from "../../../engine/film";
import { CLAMP, mix, spr } from "../../../engine/motion";
import { FPS } from "../../../engine/timeline.js";
import { useLayout } from "../../../engine/layout";
import { Area, Counter, Headline, Pill, SceneShell, useTheme } from "../../../kit";
import { BEAT, BPM, SCENES, TOTAL_SECONDS } from "../timeline.js";

export function Beat() {
  const f = useCurrentFrame();
  const S = useScene("beat");
  const t = useTheme();
  const { u, wide } = useLayout();
  const beatFrames = Math.round(BEAT * FPS);
  const total = Math.round(TOTAL_SECONDS / BEAT);
  const W = (wide ? 1560 : 960) * u;
  const col = W / total;
  const H = 150 * u;
  // Each beat flashes the bar lines and pulses the tempo
  const sinceBeat = f % beatFrames;
  const flash = interpolate(sinceBeat, [0, 7], [1, 0], CLAMP);
  const dropAt = (i: number) => 12 + i * beatFrames;

  return (
    <SceneShell enter="zoom" leave="whipR">
      <Area gap={56}>
        <div style={{ display: "flex", flexDirection: wide ? "row" : "column", alignItems: "center", gap: 28 * u }}>
          <Headline words="Every cut on the beat." at={S.word(0)} size={wide ? 84 : 70} />
          <Pill tone="soft" size={26} style={{ transform: `scale(${1 + flash * 0.06})`, fontFamily: t.mono }}>
            <Counter to={BPM} at={4} dur={24} suffix=" BPM" />
          </Pill>
        </div>

        <div style={{ position: "relative", width: W, height: H }}>
          {Array.from({ length: total + 1 }, (_, k) => {
            const bar = k % 4 === 0;
            return <div key={k} style={{ position: "absolute", left: k * col, top: bar ? 0 : H * 0.2, bottom: bar ? 0 : H * 0.2, width: bar ? 2 * u : 1 * u, background: bar ? t.ink : t.faint, opacity: bar ? 0.25 + 0.5 * flash : 0.3 }} />;
          })}
          {SCENES.map((s, i) => {
            const from = Math.round(s.start / BEAT);
            const beats = Math.round(s.length / BEAT);
            const k = spr(f, dropAt(i), { damping: 13, stiffness: 220 });
            const lit = s.id === "beat";
            return (
              <div
                key={s.id}
                style={{
                  position: "absolute",
                  left: from * col + 3 * u,
                  width: beats * col - 6 * u,
                  top: H * 0.22,
                  height: H * 0.56,
                  borderRadius: 12 * u,
                  background: lit ? t.accent : t.card.bg,
                  boxShadow: lit ? `0 0 ${40 * u}px ${t.accentSoft}` : `inset 0 0 0 ${1.5 * u}px ${t.line}`,
                  color: lit ? t.onAccent : t.card.ink,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontFamily: t.mono,
                  fontSize: (wide ? 20 : 15) * u,
                  fontWeight: 700,
                  opacity: Math.min(1, k * 2),
                  transform: `translateY(${mix(-90 * u, 0, k)}px) scale(${mix(0.9, 1, k)})`,
                }}
              >
                {s.id}
              </div>
            );
          })}
        </div>
      </Area>
      {SCENES.map((s, i) => (
        <Sfx key={s.id} at={dropAt(i)} name="k-drop_003" volume={0.35} />
      ))}
    </SceneShell>
  );
}
