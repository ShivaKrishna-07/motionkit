// Version 2. "and post them for you. On Instagram, Facebook, TikTok, YouTube, LinkedIn and X." Each platform
// springs up as it's named and a copy of the post flies into it: posted by itself, on full autopilot.
import { AbsoluteFill, Img, interpolate, useCurrentFrame } from "remotion";
import { Check } from "lucide-react";
import { FONT, LIGHT, OUT, UI } from "../../theme";
import { CLAMP, css, enter, exit, both, mix, prog, spr } from "../../../../engine/motion";
import { Sfx, useScene } from "../../../../engine/film";
import { Badge } from "../../ui/kit";
import { BRAND_ORDER, BRANDS, BrandTile } from "../../ui/brands";
import { asset } from "../../asset";

const POST = { cx: 960, top: 120, w: 300, h: 375 };
const TILE = 150;
const ROW_Y = 700;
const xOf = (i: number) => 960 + (i - 2.5) * 262;

export function Post() {
  const f = useCurrentFrame();
  const S = useScene("post");
  // Word 6 is Instagram; the names follow in BRAND_ORDER
  const named = BRAND_ORDER.map((_, i) => S.word(6 + i + (i === 5 ? 1 : 0)));
  const youAt = S.word(4);
  const card = both(enter(f, 0, { y: 50, dur: 16 }), exit(f, S.frames, { dur: 10, y: -30 }));
  const pulse = interpolate(f, [S.word(1), S.word(1) + 6, youAt + 10], [1, 1.04, 1], CLAMP);
  const lastLand = named[5] + 4;
  const outro = prog(f, lastLand + 8, 14, OUT);
  const leave = prog(f, S.frames - 10, 10);

  return (
    <AbsoluteFill style={{ fontFamily: FONT, opacity: 1 - leave }}>
      {/* The post, posting itself */}
      <div style={{ position: "absolute", left: POST.cx - POST.w / 2, top: POST.top, width: POST.w, ...css(card) }}>
        <div style={{ display: "flex", justifyContent: "center", marginBottom: 16 }}>
          <span style={{ display: "inline-flex", alignItems: "center", gap: 10, padding: "10px 18px", borderRadius: 99, background: UI.surface, boxShadow: LIGHT.liftSoft, fontSize: 18, fontWeight: 800, color: UI.ink }}>
            <span style={{ width: 10, height: 10, borderRadius: 99, background: UI.success, boxShadow: `0 0 ${8 + 5 * Math.sin(f / 4)}px rgba(27,110,69,0.8)` }} />
            Autopilot · posting for you
          </span>
        </div>
        <div style={{ width: POST.w, height: POST.h, borderRadius: 20, overflow: "hidden", boxShadow: LIGHT.lift, transform: `scale(${pulse})` }}>
          <Img src={asset("ads/080.jpg")} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
        </div>
      </div>

      {/* "Posted everywhere. Automatically." once the last one lands */}
      <div style={{ position: "absolute", left: 0, right: 0, top: 960, display: "flex", justifyContent: "center", gap: 18, fontSize: 46, fontWeight: 800, letterSpacing: "-0.035em", opacity: outro, transform: `translateY(${mix(24, 0, outro)}px)` }}>
        <span style={{ color: LIGHT.ink }}>Posted everywhere.</span>
        <span style={{ color: LIGHT.accent }}>Automatically.</span>
      </div>

      {/* The six platforms, each as it's named */}
      {BRAND_ORDER.map((b, i) => {
        const at = named[i] - 2;
        const t = spr(f, at, { damping: 11, stiffness: 190, mass: 0.8 });
        const landed = f >= at + 10;
        const glow = interpolate(f, [at + 10, at + 14, at + 30], [0, 1, 0.25], CLAMP);
        const hint = prog(f, 20, 14);
        return (
          <div key={b} style={{ position: "absolute", left: xOf(i) - TILE / 2, top: ROW_Y - TILE / 2, width: TILE, display: "flex", flexDirection: "column", alignItems: "center", gap: 16 }}>
            {/* A faint slot shows where each platform will land */}
            <div style={{ position: "absolute", top: 0, width: TILE, height: TILE, borderRadius: TILE * 0.26, border: "2px dashed rgba(21,23,28,0.12)", opacity: hint * (1 - Math.min(1, t * 3)) }} />
            <div style={{ transform: `translateY(${mix(70, 0, t)}px) scale(${mix(0.4, 1, Math.min(1.08, t))})`, opacity: Math.min(1, t * 3), boxShadow: `0 24px 50px rgba(21,23,28,0.18), 0 0 0 ${8 * glow}px rgba(47,69,197,${0.18 * glow})`, borderRadius: TILE * 0.26 }}>
              <BrandTile brand={b} size={TILE} />
            </div>
            <span style={{ fontSize: 24, fontWeight: 800, letterSpacing: "-0.02em", color: LIGHT.ink, opacity: Math.min(1, t * 2) }}>{BRANDS[b].label}</span>
            <span style={{ opacity: landed ? 1 : 0, transform: `scale(${landed ? mix(1.3, 1, prog(f, at + 10, 8, OUT)) : 0.8})` }}>
              <Badge tone="success" icon={Check} size={15}>Posted</Badge>
            </span>
          </div>
        );
      })}

      {/* A copy of the post flying into each platform */}
      {BRAND_ORDER.map((b, i) => {
        const t = prog(f, named[i] - 6, 14, (v) => 1 - Math.pow(1 - v, 2));
        if (t <= 0 || t >= 1) return null;
        const from = { x: POST.cx, y: POST.top + 60 + POST.h * 0.8 };
        const to = { x: xOf(i), y: ROW_Y };
        const ctrl = { x: (from.x + to.x) / 2, y: from.y - 40 };
        const x = (1 - t) ** 2 * from.x + 2 * (1 - t) * t * ctrl.x + t * t * to.x;
        const y = (1 - t) ** 2 * from.y + 2 * (1 - t) * t * ctrl.y + t * t * to.y;
        const s = mix(0.9, 0.35, t);
        return <Img key={b} src={asset("ads/080.jpg")} style={{ position: "absolute", left: x - 60 * s, top: y - 75 * s, width: 120 * s, height: 150 * s, objectFit: "cover", borderRadius: 10, boxShadow: "0 14px 28px rgba(21,23,28,0.25)", transform: `rotate(${(1 - t) * (i - 2.5) * 4}deg)` }} />;
      })}

      <Sfx at={S.word(1)} name="k-maximize_004" volume={0.4} />
      {BRAND_ORDER.map((_, i) => (
        <Sfx key={i} at={named[i] - 2} name={["pop", "k-drop_002", "k-pluck_001", "pop", "k-drop_003", "k-pluck_001"][i]} volume={0.5} />
      ))}
      <Sfx at={lastLand + 8} name="chime" volume={0.4} />
    </AbsoluteFill>
  );
}
