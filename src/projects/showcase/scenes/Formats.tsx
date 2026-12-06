// "One timeline. Wide, vertical or square.": the same frame of this film three ways, each arriving as the voice
// names it, labelled with where it plays
import { useCurrentFrame } from "remotion";
import { useScene, Sfx } from "../../../engine/film";
import { mix, prog, spr } from "../../../engine/motion";
import { useLayout } from "../../../engine/layout";
import { Area, Headline, SceneShell, useTheme } from "../../../kit";
import { Mark } from "../Mark";

/** One frame of the film at w×h pixels */
function Thumb({ w, h }: { w: number; h: number }) {
  const t = useTheme();
  const s = Math.min(w, h);
  return (
    <div style={{ width: w, height: h, borderRadius: s * 0.08, overflow: "hidden", position: "relative", background: `radial-gradient(circle at 25% 15%, ${t.glow[0]} 0%, transparent 60%), radial-gradient(circle at 85% 95%, ${t.glow[1]} 0%, transparent 55%), #0b0d11`, boxShadow: t.shadow, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: s * 0.06 }}>
      <Mark size={s * 0.26} />
      <span style={{ fontFamily: t.display, fontWeight: 700, fontSize: s * 0.11, letterSpacing: "-0.05em", color: t.ink }}>motionkit</span>
    </div>
  );
}

export function Formats() {
  const f = useCurrentFrame();
  const S = useScene("formats");
  const t = useTheme();
  const { u, wide, square } = useLayout();
  // Wide: three in a row at one height. Otherwise the wide frame on top, the other two under it (smaller on square)
  const z = square ? 0.76 : 1;
  const sizes = wide
    ? [
        { w: (430 * 16) / 9, h: 430 },
        { w: (430 * 9) / 16, h: 430 },
        { w: 430, h: 430 },
      ]
    : [
        { w: 760, h: 428 },
        { w: (400 * 9) / 16, h: 400 },
        { w: 300, h: 300 },
      ];
  const FRAMES = [
    { label: "16:9", use: "YouTube, websites", at: S.word(2) },
    { label: "9:16", use: "Reels, TikTok, Shorts", at: S.word(3) },
    { label: "1:1", use: "Feeds", at: S.word(5) },
  ];
  const frame = (i: number) => {
    const k = spr(f, FRAMES[i].at, { damping: 14, stiffness: 170 });
    const label = prog(f, FRAMES[i].at + 6, 10);
    return (
      <div key={i} style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 18 * u, opacity: Math.min(1, k * 2), transform: `translateY(${mix(70 * u, 0, k)}px) scale(${mix(0.85, 1, k)})` }}>
        <Thumb w={sizes[i].w * u * z} h={sizes[i].h * u * z} />
        <span style={{ display: "flex", gap: 12 * u, alignItems: "baseline", opacity: label, fontFamily: t.font }}>
          <b style={{ fontFamily: t.mono, fontSize: 24 * u, color: t.accent }}>{FRAMES[i].label}</b>
          <span style={{ fontSize: 20 * u, fontWeight: 600, color: t.soft }}>{FRAMES[i].use}</span>
        </span>
      </div>
    );
  };
  return (
    <SceneShell enter="whipR" leave="zoom">
      <Area gap={wide ? 64 : 40}>
        <Headline words="One timeline." at={S.word(0)} size={wide ? 84 : 70} />
        {wide ? (
          <div style={{ display: "flex", alignItems: "flex-start", gap: 56 * u }}>{[0, 1, 2].map(frame)}</div>
        ) : (
          <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 36 * u }}>
            {frame(0)}
            <div style={{ display: "flex", alignItems: "flex-start", gap: 48 * u }}>
              {frame(1)}
              {frame(2)}
            </div>
          </div>
        )}
      </Area>
      {FRAMES.map((x) => (
        <Sfx key={x.label} at={x.at - 1} name="k-maximize_004" volume={0.45} />
      ))}
    </SceneShell>
  );
}
