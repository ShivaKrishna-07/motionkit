// The close. The logo draws itself and the name wipes in on "Instant"; "Everyone in the loop." rises word by
// word, "Instantly." lands in the accent with a burst of light, and the six features light up in a row under it.
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { AudioLines, ClipboardCheck, Languages, Radio, Sparkles, Vote } from "lucide-react";
import { SceneShell } from "../../../kit/SceneShell";
import { CLAMP, css, enter, mix, prog, spr } from "../../../engine/motion";
import { Sfx, useScene } from "../../../engine/film";
import { C, FONT } from "../theme";
import { Bloom, LogoMark, Pill } from "../ui";

const FEATURES = [
  { icon: Sparkles, label: "Catch me up" },
  { icon: AudioLines, label: "Clean voice notes" },
  { icon: Languages, label: "Live translation" },
  { icon: ClipboardCheck, label: "Call recaps" },
  { icon: Vote, label: "Group plans" },
  { icon: Radio, label: "Hold to talk" },
];

export function Close() {
  const f = useCurrentFrame();
  const S = useScene("close");
  const nameAt = S.word(0);
  const lastAt = S.word(5);
  const pop = spr(f, 2, { damping: 12, stiffness: 170 });
  const wipe = prog(f, nameAt - 3, 16);
  const shine = interpolate(f, [nameAt + 8, nameAt + 34], [-40, 140], CLAMP);
  const land = spr(f, lastAt, { damping: 10, stiffness: 220 });
  const chipsAt = S.end() - 14;

  return (
    <SceneShell enter="zoom" leave="fade" inFrames={12} outFrames={26} drift={0.035}>
      <AbsoluteFill style={{ fontFamily: FONT }}>
        <div style={{ position: "absolute", left: 0, right: 0, top: 170, display: "flex", justifyContent: "center" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 34 * wipe }}>
            <div style={{ transform: `scale(${mix(0.3, 1, pop)})` }}>
              <LogoMark size={150} draw={prog(f, 4, 24)} glow={interpolate(f, [0, 30, lastAt, lastAt + 20], [1.2, 0.7, 0.7, 1.1], CLAMP)} />
            </div>
            <div style={{ maxWidth: wipe * 560, overflow: "hidden", position: "relative" }}>
              <span style={{ display: "block", fontSize: 150, fontWeight: 800, letterSpacing: "-0.055em", lineHeight: 1.05, color: C.ink, whiteSpace: "nowrap", paddingRight: 10, transform: `translateX(${mix(-50, 0, wipe)}px)` }}>Instant</span>
              <span style={{ position: "absolute", inset: 0, background: `linear-gradient(100deg, transparent ${shine - 20}%, rgba(255,255,255,0.85) ${shine}%, transparent ${shine + 20}%)`, mixBlendMode: "screen" }} />
            </div>
          </div>
        </div>

        <div style={{ position: "absolute", left: 0, right: 0, top: 430, display: "flex", flexDirection: "column", alignItems: "center", gap: 0 }}>
          <div style={{ display: "flex", columnGap: "0.24em", fontSize: 104, fontWeight: 800, letterSpacing: "-0.05em", color: C.ink, lineHeight: 1.1 }}>
            {S.words().slice(1, 5).map((w, i) => (
              <span key={i} style={{ display: "inline-block", ...css(enter(f, S.word(i + 1), { y: 40, dur: 13 })) }}>{w.word}</span>
            ))}
          </div>
          <span style={{ display: "inline-block", fontSize: 128, fontWeight: 900, letterSpacing: "-0.055em", lineHeight: 1.1, color: C.accent, opacity: Math.min(1, land * 2), transform: `scale(${mix(1.5, 1, land)})`, filter: land < 0.6 ? `blur(${(0.6 - land) * 16}px)` : undefined }}>Instantly.</span>
        </div>

        <div style={{ position: "absolute", left: 0, right: 0, top: 840, display: "flex", justifyContent: "center", gap: 16 }}>
          {FEATURES.map((ft, i) => {
            const t = spr(f, chipsAt + i * 5, { damping: 13, stiffness: 240 });
            const Icon = ft.icon;
            return (
              <span key={ft.label} style={{ opacity: Math.min(1, t * 2), transform: `translateY(${mix(30, 0, t)}px) scale(${mix(0.8, 1, t)})` }}>
                <Pill tone="light" size={23} icon={<Icon size={22} color={C.accent} strokeWidth={2.4} />}>{ft.label}</Pill>
              </span>
            );
          })}
        </div>

        <Bloom at={lastAt} dur={16} strength={0.7} />
        <Sfx at={2} name="k-maximize_008" volume={0.6} />
        <Sfx at={nameAt - 3} name="shimmer" volume={0.5} />
        <Sfx at={lastAt} name="impact" volume={0.5} />
        {FEATURES.map((_, i) => (
          <Sfx key={i} at={chipsAt + i * 5} name="k-pluck_001" volume={0.6} rate={1 + i * 0.05} />
        ))}
        <Sfx at={chipsAt + 34} name="chime" volume={0.45} />
      </AbsoluteFill>
    </SceneShell>
  );
}
