// The landing site's link preview (1200×630): the promise on the left, three real Comet posts fanned on the right.
// Rendered once as a still into prodo-landing/src/app/opengraph-image.png (see that project's README).
import { AbsoluteFill, Img } from "remotion";
import { FONT, LIGHT } from "../theme";
import { LightBackdrop } from "../ui/Backdrop";
import { LogoMark } from "../ui/kit";
import { BRAND_ORDER, BrandTile } from "../ui/brands";
import { asset } from "../asset";

const POSTS = [
  { src: "demo/comet-ad-4f6eb9.jpg", x: 690, y: 150, r: -9 },
  { src: "demo/comet-ad-36c19f.jpg", x: 930, y: 140, r: 8 },
  { src: "demo/comet-ad-34d368.jpg", x: 805, y: 95, r: -1 },
];

export function OgCard() {
  return (
    <AbsoluteFill style={{ fontFamily: FONT, color: LIGHT.ink }}>
      <LightBackdrop glow={1.1} />
      {POSTS.map((p) => (
        <Img key={p.src} src={asset(p.src)} style={{ position: "absolute", left: p.x, top: p.y, width: 280, height: 350, objectFit: "cover", borderRadius: 22, transform: `rotate(${p.r}deg)`, boxShadow: "0 30px 60px rgba(21,23,28,0.22), 0 0 0 1px rgba(21,23,28,0.06)" }} />
      ))}
      <div style={{ position: "absolute", left: 72, top: 70, display: "flex", alignItems: "center", gap: 16 }}>
        <LogoMark size={58} />
        <span style={{ fontSize: 42, fontWeight: 800, letterSpacing: "-0.03em" }}>Prodo</span>
      </div>
      <div style={{ position: "absolute", left: 72, top: 190, width: 600, fontSize: 66, fontWeight: 800, letterSpacing: "-0.045em", lineHeight: 1.02 }}>
        Your social media, on <span style={{ color: LIGHT.accent }}>full autopilot.</span>
      </div>
      <div style={{ position: "absolute", left: 72, top: 360, width: 560, fontSize: 25, fontWeight: 600, lineHeight: 1.4, color: "#555b69" }}>
        AI makes your ads and videos from your real products, and posts them every week.
      </div>
      <div style={{ position: "absolute", left: 72, top: 488, display: "flex", gap: 12 }}>
        {BRAND_ORDER.map((b) => (
          <BrandTile key={b} brand={b} size={46} style={{ boxShadow: "0 8px 18px rgba(21,23,28,0.14)" }} />
        ))}
      </div>
    </AbsoluteFill>
  );
}
