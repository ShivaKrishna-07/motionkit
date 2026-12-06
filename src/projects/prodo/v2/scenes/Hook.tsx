// Version 2 (light). 0–4 s. The pain in kinetic type: "Every business needs fresh content." then three slams,
// "Every. Single. Week." while a week counter spins behind them.
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { LIGHT, FONT, IN, MONO } from "../../theme";
import { CLAMP, enter, exit, mix, prog, SpokenWords, spr, css, both } from "../../../../engine/motion";
import { Sfx, useScene } from "../../../../engine/film";
import { interpolate } from "remotion";

const DAYS = ["MON", "TUE", "WED", "THU", "FRI", "SAT", "SUN"];

export function Hook() {
  const f = useCurrentFrame();
  const S = useScene("hook");
  const slams = [0, 1, 2].map((i) => S.word(i, "week"));
  const words = S.words("hook");

  // The first line pushes in slowly, then leaves upward as the slams arrive
  const out1 = prog(f, slams[0] - 7, 9, IN);
  const push = interpolate(f, [0, slams[0]], [1, 1.05], CLAMP);

  // The week strip: days race past faster and faster while the slams land
  const race = Math.max(0, f - slams[0] + 4);
  const day = Math.floor(race * 0.55 + race * race * 0.012) % 7;
  const weekNo = Math.min(52, 1 + Math.floor(race * 0.9 + race * race * 0.02));
  const strip = enter(f, slams[0] - 4, { y: 20, dur: 10 });

  // The last word rushes at the camera into the next scene
  const rush = prog(f, S.frames - 9, 9, IN);

  return (
    <AbsoluteFill style={{ fontFamily: FONT, color: LIGHT.ink, alignItems: "center", justifyContent: "center" }}>
      {/* Line 1 */}
      <div style={{ position: "absolute", width: 1500, opacity: 1 - out1, transform: `translateY(${-90 * out1}px) scale(${push})`, filter: out1 > 0 ? `blur(${out1 * 12}px)` : undefined }}>
        {/* Two lines, broken so the accent stays whole: "Every business needs" / "fresh content." */}
        <SpokenWords words={words.slice(0, 3)} style={{ fontSize: 112, fontWeight: 800, letterSpacing: "-0.045em", lineHeight: 1.08 }} />
        <SpokenWords words={words.slice(3)} accent={[0, 1]} accentColor={LIGHT.accent} style={{ fontSize: 112, fontWeight: 800, letterSpacing: "-0.045em", lineHeight: 1.08 }} />
      </div>

      {/* The slams: each word lands hard and the next pushes it away */}
      {S.words("week").map((w, i) => {
        const at = slams[i];
        const next = slams[i + 1];
        if (f < at - 1) return null;
        const land = spr(f, at - 1, { damping: 14, stiffness: 320, mass: 0.7 });
        const away = next !== undefined ? prog(f, next - 1, 5, IN) : 0;
        const scale = mix(1.45, 1, land) * mix(1, 0.82, away) * (i === 2 ? mix(1, 2.6, rush) : 1);
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              fontSize: 250,
              fontWeight: 800,
              letterSpacing: "-0.055em",
              color: i === 2 ? LIGHT.accent : LIGHT.ink,
              opacity: Math.min(1, (f - at + 2) / 2) * (1 - away) * (1 - rush),
              transform: `translateY(${-60 * away - 20}px) scale(${scale})`,
              filter: away + rush > 0.02 ? `blur(${(away + rush) * 14}px)` : undefined,
            }}
          >
            {w.word}
          </div>
        );
      })}

      {/* The week racing past */}
      <div style={{ position: "absolute", bottom: 170, display: "flex", flexDirection: "column", alignItems: "center", gap: 18, ...css(both(strip, exit(f, S.frames, { dur: 8 }))) }}>
        <span style={{ fontFamily: MONO, fontSize: 22, letterSpacing: "0.2em", color: LIGHT.faint }}>WEEK {String(weekNo).padStart(2, "0")}</span>
        <div style={{ display: "flex", gap: 12 }}>
          {DAYS.map((d, i) => (
            <span
              key={d}
              style={{
                width: 92,
                padding: "10px 0",
                textAlign: "center",
                borderRadius: 999,
                fontSize: 17,
                fontWeight: 800,
                letterSpacing: "0.08em",
                color: i === day ? "#ffffff" : LIGHT.faint,
                background: i === day ? LIGHT.accent : "rgba(21,23,28,0.05)",
                border: "1px solid rgba(21,23,28,0.08)",
              }}
            >
              {d}
            </span>
          ))}
        </div>
      </div>

      <Sfx at={slams[0] - 1} name="k-drop_002" volume={0.55} />
      <Sfx at={slams[1] - 1} name="pop" volume={0.5} />
      <Sfx at={slams[2] - 1} name="k-drop_003" volume={0.6} />
      <Sfx at={slams[2] - 1} name="subdrop" volume={0.35} />
      <Sfx at={S.frames - 6} name="whoosh" volume={0.5} />
    </AbsoluteFill>
  );
}
