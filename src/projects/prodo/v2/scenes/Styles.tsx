// Version 2. "Pick the kinds of posts you love." The "Your content" step (modules/onboarding, StylePicker):
// real style names from core/content/styles.ts, each shown with a real Prodo post; four are picked in order.
import { AbsoluteFill, Img, interpolate, Sequence, useCurrentFrame } from "remotion";
import { Video } from "@remotion/media";
import { FONT, GLIDE, LIGHT, OUT, UI } from "../../theme";
import { both, CLAMP, css, enter, exit, mix, prog, spr, Stage } from "../../../../engine/motion";
import { Sfx, useScene } from "../../../../engine/film";
import { ClickRing, Cursor } from "../../ui/kit";
import { asset } from "../../asset";

type Style = { name: string; media: string; video?: boolean };
const IMAGE: Style[] = [
  { name: "Product photo", media: "ads/031.jpg" },
  { name: "Lifestyle", media: "ads/080.jpg" },
  { name: "Before and after", media: "ads/032.jpg" },
  { name: "Offer", media: "ads/011.jpg" },
];
const VIDEO: Style[] = [
  { name: "Showcase", media: "videos/016.mp4", video: true },
  { name: "Talking to camera", media: "videos/064.mp4", video: true },
  { name: "How-to", media: "videos/010.mp4", video: true },
  { name: "Behind the scenes", media: "ads/019.jpg" },
];
const W = 1500;
const H = 830;
const CARD = { w: 318, h: 250, gap: 26, left: 76 };
const ROWS = [270, 590];
/** The picks, in order: [row, column] */
const PICKS: [number, number][] = [
  [0, 1],
  [1, 0],
  [0, 2],
  [1, 1],
];

const cardPos = (row: number, col: number) => ({ x: CARD.left + col * (CARD.w + CARD.gap), y: ROWS[row] });

export function Styles() {
  const f = useCurrentFrame();
  const S = useScene("styles");
  const firstPick = S.word(2);
  const pickAt = PICKS.map((_, i) => firstPick + i * 13);
  const look = both(enter(f, 0, { y: 80, dur: 16, blur: 10 }), exit(f, S.frames, { dur: 10, y: -40 }));

  // The cursor glides from pick to pick (in page coordinates), pressing on each
  const target = (i: number) => {
    const [r, c] = PICKS[i];
    const p = cardPos(r, c);
    return { x: p.x + CARD.w * 0.62, y: p.y + 120 };
  };
  let cx = 1380;
  let cy = 760;
  for (let i = 0; i < PICKS.length; i++) {
    const t = prog(f, pickAt[i] - 10, 9, GLIDE);
    const from = i === 0 ? { x: 1380, y: 760 } : target(i - 1);
    if (f >= pickAt[i] - 10) {
      cx = mix(from.x, target(i).x, t);
      cy = mix(from.y, target(i).y, t) - Math.sin(t * Math.PI) * 30;
    }
  }
  const press = Math.max(...pickAt.map((a) => interpolate(f, [a, a + 3, a + 7], [0, 1, 0], CLAMP)));

  const rankOf = (row: number, col: number) => PICKS.findIndex(([r, c]) => r === row && c === col);

  const card = (s: Style, row: number, col: number) => {
    const p = cardPos(row, col);
    const rank = rankOf(row, col);
    const on = rank >= 0 && f >= pickAt[rank];
    const pop = rank >= 0 ? spr(f, pickAt[rank], { damping: 12, stiffness: 260 }) : 0;
    const appear = enter(f, 6 + (row * 4 + col) * 2, { y: 30, dur: 12 });
    return (
      <div key={s.name} style={{ position: "absolute", left: p.x, top: p.y, width: CARD.w, height: CARD.h, borderRadius: 18, background: UI.surface, overflow: "hidden", border: `2px solid ${on ? LIGHT.accent : UI.line}`, boxShadow: on ? "0 0 0 5px rgba(47,69,197,0.14), 0 14px 30px rgba(21,23,28,0.10)" : "0 2px 6px rgba(21,23,28,0.05)", ...css(appear), transform: `${css(appear).transform} scale(${on ? 1 + 0.03 * Math.sin(Math.min(1, pop) * Math.PI) : 1})` }}>
        <div style={{ position: "relative", height: 182, overflow: "hidden", background: UI.sunken }}>
          {s.video ? (
            <Sequence layout="none">
              <Video src={asset(s.media)} muted loop objectFit="cover" style={{ width: CARD.w, height: 182 }} />
            </Sequence>
          ) : (
            <Img src={asset(s.media)} style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: "50% 30%" }} />
          )}
          {on && (
            <span style={{ position: "absolute", right: 12, top: 12, width: 38, height: 38, borderRadius: 99, background: LIGHT.accent, color: "#fff", display: "grid", placeItems: "center", fontSize: 19, fontWeight: 800, transform: `scale(${mix(0.3, 1, Math.min(1.1, pop))})`, boxShadow: "0 6px 14px rgba(47,69,197,0.4)" }}>
              {rank + 1}
            </span>
          )}
        </div>
        <div style={{ padding: "14px 16px", fontSize: 20, fontWeight: 750, color: on ? LIGHT.accent : UI.ink }}>{s.name}</div>
      </div>
    );
  };

  return (
    <AbsoluteFill style={{ fontFamily: FONT }}>
      <Stage rx={interpolate(f, [0, S.frames], [6, 2])} ry={interpolate(f, [0, S.frames], [-4, 2])} scale={interpolate(f, [0, S.frames], [0.96, 1.02])}>
        <div style={{ position: "absolute", left: (1920 - W) / 2, top: (1080 - H) / 2, width: W, height: H, borderRadius: 24, background: UI.bg, boxShadow: LIGHT.lift, overflow: "hidden", color: UI.ink, ...css(look) }}>
          <div style={{ position: "absolute", left: CARD.left, top: 44, display: "flex", flexDirection: "column", gap: 8 }}>
            <span style={{ fontSize: 16, fontWeight: 800, letterSpacing: "0.08em", color: LIGHT.accent }}>SET UP PRODO</span>
            <span style={{ fontSize: 44, fontWeight: 800, letterSpacing: "-0.03em" }}>Your content</span>
            <span style={{ fontSize: 20, color: UI.muted }}>What your posts should look and sound like. Your first pick is used most.</span>
          </div>
          <span style={{ position: "absolute", left: CARD.left, top: ROWS[0] - 36, fontSize: 17, fontWeight: 800, color: UI.inkSoft }}>Image styles</span>
          <span style={{ position: "absolute", left: CARD.left, top: ROWS[1] - 36, fontSize: 17, fontWeight: 800, color: UI.inkSoft }}>Video styles</span>
          {IMAGE.map((s, c) => card(s, 0, c))}
          {VIDEO.map((s, c) => card(s, 1, c))}
          {pickAt.map((a, i) => {
            const t = target(i);
            return <ClickRing key={i} x={t.x} y={t.y} t={prog(f, a + 1, 12, OUT)} />;
          })}
          <Cursor x={cx} y={cy} press={press} opacity={prog(f, pickAt[0] - 14, 6) * (1 - prog(f, S.frames - 8, 6))} />
        </div>
      </Stage>

      <Sfx at={0} name="k-maximize_004" volume={0.35} />
      {pickAt.map((a, i) => (
        <Sfx key={i} at={a} name={i % 2 ? "k-select_003" : "mouse-click"} volume={0.45} />
      ))}
    </AbsoluteFill>
  );
}
