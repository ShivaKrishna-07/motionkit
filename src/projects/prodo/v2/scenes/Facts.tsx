// Version 2. "Real products. Real prices. Nothing made up." The plain Wings of Avalon photo becomes the ad;
// the price printed on it is Royal Gypsy's own; an invented claim is blocked (Prodo's facts-only rule).
import { AbsoluteFill, Img, useCurrentFrame } from "remotion";
import { ArrowRight, Check, X } from "lucide-react";
import { FONT, LIGHT, OUT, UI } from "../../theme";
import { both, css, enter, exit, mix, prog } from "../../../../engine/motion";
import { Sfx, useScene } from "../../../../engine/film";
import { Badge } from "../../ui/kit";
import { asset } from "../../asset";

const PHOTO = { x: 120, y: 330, w: 560, h: 376 };
const AD = { x: 800, y: 110, w: 600, h: 750 };
/** The printed price on the ad (its own pixels at this size) */
const PRICE = { x: 428, y: 216, w: 152, h: 54 };
const CHIP_X = 1450;

export function Facts() {
  const f = useCurrentFrame();
  const S = useScene("facts");
  const productsAt = S.word(0);
  const pricesAt = S.word(2);
  const nothingAt = S.word(4);
  const upAt = S.word(6);
  const leave = prog(f, S.frames - 10, 10);

  const photo = both(enter(f, productsAt - 4, { x: -60, y: 0, dur: 14 }), exit(f, S.frames, { dur: 10 }));
  const ad = both(enter(f, productsAt + 6, { x: 60, y: 0, scale: 0.94, dur: 16 }), exit(f, S.frames, { dur: 10 }));
  const arrow = prog(f, productsAt + 4, 12, OUT);
  const box = prog(f, pricesAt, 9);
  const strike = prog(f, upAt - 4, 8);

  return (
    <AbsoluteFill style={{ fontFamily: FONT, opacity: 1 - leave * 0.6 }}>
      {/* The real product photo */}
      <div style={{ position: "absolute", left: PHOTO.x, top: PHOTO.y - 56, ...css(photo) }}>
        <span style={{ display: "block", marginBottom: 16 }}>
          <Badge tone="primary" size={17}>Your product photo</Badge>
        </span>
        <div style={{ width: PHOTO.w, height: PHOTO.h, borderRadius: 20, overflow: "hidden", boxShadow: LIGHT.lift, background: "#fff" }}>
          <Img src={asset("ads/rgp-5.jpg")} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
        </div>
      </div>

      <div style={{ position: "absolute", left: PHOTO.x + PHOTO.w + 22, top: PHOTO.y + PHOTO.h / 2 - 32, width: 80, height: 64, display: "grid", placeItems: "center", opacity: arrow, transform: `translateX(${mix(-20, 0, arrow)}px)` }}>
        <ArrowRight size={52} strokeWidth={2.6} color={LIGHT.accent} />
      </div>

      {/* The ad Prodo made from it */}
      <div style={{ position: "absolute", left: AD.x, top: AD.y, width: AD.w, height: AD.h, borderRadius: 22, overflow: "hidden", boxShadow: LIGHT.lift, ...css(ad) }}>
        <Img src={asset("ads/076.jpg")} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
        <div style={{ position: "absolute", left: PRICE.x, top: PRICE.y, width: PRICE.w, height: PRICE.h, borderRadius: 12, border: `3px solid ${LIGHT.accent}`, background: "rgba(47,69,197,0.10)", opacity: box, transform: `scale(${mix(1.3, 1, box)})` }} />
      </div>

      {/* The price is theirs */}
      <div style={{ position: "absolute", left: CHIP_X, top: 300, width: 400, padding: "18px 22px", borderRadius: 18, background: UI.surface, boxShadow: LIGHT.lift, display: "flex", flexDirection: "column", gap: 8, color: UI.ink, ...css(enter(f, pricesAt + 4, { x: 40, y: 0, dur: 12 })) }}>
        <span style={{ fontSize: 14, fontWeight: 800, letterSpacing: "0.1em", color: UI.faint }}>PRICE</span>
        <span style={{ fontSize: 44, fontWeight: 800, letterSpacing: "-0.03em", lineHeight: 1 }}>₪1,790</span>
        <span>
          <Badge tone="success" icon={Check} size={15}>Your real price</Badge>
        </span>
      </div>

      {/* An invented claim never gets in */}
      <div style={{ position: "absolute", left: CHIP_X, top: 540, width: 400, padding: "18px 22px", borderRadius: 18, background: UI.surface, boxShadow: LIGHT.lift, border: `2px solid ${f >= upAt ? "rgba(180,35,24,0.45)" : "transparent"}`, display: "flex", flexDirection: "column", gap: 10, color: UI.ink, ...css(enter(f, nothingAt - 2, { x: 40, y: 0, dur: 12 })) }}>
        <span style={{ fontSize: 14, fontWeight: 800, letterSpacing: "0.1em", color: UI.faint }}>MADE-UP CLAIM</span>
        <span style={{ position: "relative", alignSelf: "flex-start", fontSize: 24, fontWeight: 750, color: f >= upAt ? UI.faint : UI.ink }}>
          “Israel's best-selling kaftan”
          <span style={{ position: "absolute", left: 0, top: "52%", height: 3, width: `${strike * 100}%`, background: LIGHT.danger, borderRadius: 2 }} />
        </span>
        <span style={{ opacity: prog(f, upAt, 6), transform: `scale(${mix(1.3, 1, prog(f, upAt, 8, OUT))})`, transformOrigin: "0 50%" }}>
          <Badge tone="danger" icon={X} size={15}>Blocked: no source</Badge>
        </span>
      </div>

      <Sfx at={productsAt - 4} name="k-maximize_004" volume={0.35} />
      <Sfx at={pricesAt} name="tick" volume={0.3} />
      <Sfx at={pricesAt + 4} name="k-confirmation_002" volume={0.3} />
      <Sfx at={nothingAt - 2} name="k-toggle_002" volume={0.3} />
      <Sfx at={upAt} name="k-drop_003" volume={0.35} />
    </AbsoluteFill>
  );
}
