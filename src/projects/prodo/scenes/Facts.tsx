// 39.5–45.2 s. "Every price and every claim comes from your own facts. Nothing made up." The real Wings of Avalon
// ad is scanned: its price and its words trace back to Royal Gypsy's own product details, and an invented
// claim is struck out (Prodo's facts-only rule: no source, no claim).
import { AbsoluteFill, Img, interpolate, useCurrentFrame } from "remotion";
import { Check, X } from "lucide-react";
import { DARK, FONT, IN, OUT, SHADOW, UI } from "../theme";
import { CLAMP, enter, mix, prog, css } from "../../../engine/motion";
import { Sfx, useScene } from "../../../engine/film";
import { Badge } from "../ui/kit";
import { asset } from "../asset";

const AD = { w: 688, h: 860 };
const AD_END = { left: 200, top: 110 };
/** Boxes on the ad (its own pixels at this size): the printed price and the description */
const PRICE = { x: 494, y: 252, w: 168, h: 56 };
const CLAIM = { x: 446, y: 186, w: 230, h: 66 };
const CARD_LEFT = 1040;

function Connector({ from, to, t }: { from: { x: number; y: number }; to: { x: number; y: number }; t: number }) {
  const mid = (from.x + to.x) / 2;
  const d = `M ${from.x} ${from.y} C ${mid} ${from.y}, ${mid} ${to.y}, ${to.x} ${to.y}`;
  return (
    <>
      <path d={d} fill="none" stroke={DARK.accent} strokeWidth={3} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - t} />
      {t > 0.98 && <circle cx={to.x} cy={to.y} r={6} fill={DARK.accent} />}
    </>
  );
}

export function Facts() {
  const f = useCurrentFrame();
  const S = useScene("facts");
  const priceAt = S.word(1);
  const claimAt = S.word(4);
  const ownAt = S.word(8);
  const factsAt = S.word(9);
  const nothingAt = S.word(10);
  const upAt = S.word(12);

  const move = prog(f, 0, 20, OUT);
  const adLeft = mix((1920 - AD.w) / 2, AD_END.left, move);
  const adTop = AD_END.top;
  const leave = prog(f, S.frames - 12, 12, IN);
  const scan = prog(f, 6, 34, (t) => t);

  const box = (b: typeof PRICE, at: number) => {
    const t = prog(f, at, 9);
    return <rect x={adLeft + b.x} y={adTop + b.y} width={b.w} height={b.h} rx={12} fill="rgba(141,156,247,0.12)" stroke={DARK.accent} strokeWidth={3} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - t} opacity={t > 0 ? 1 : 0} />;
  };

  const card = (top: number, at: number) => css(enter(f, at, { x: 60, y: 0, scale: 0.96, dur: 14 }), { position: "absolute", left: CARD_LEFT, top, width: 700 });
  const confirmed = (at: number) => f >= at;
  const strike = prog(f, upAt - 6, 9);

  return (
    <AbsoluteFill style={{ fontFamily: FONT, opacity: 1 - leave, transform: `scale(${1 - leave * 0.35})`, filter: leave > 0.02 ? `blur(${leave * 10}px)` : undefined }}>
      {/* The ad, sliding from centre to the left */}
      <div style={{ position: "absolute", left: adLeft, top: adTop, width: AD.w, height: AD.h, borderRadius: 18, overflow: "hidden", boxShadow: SHADOW.float, transform: `scale(${interpolate(f, [0, 20], [1.06, 1], CLAMP)})` }}>
        <Img src={asset("ads/076.jpg")} style={{ width: AD.w, height: AD.h, objectFit: "cover" }} />
        {/* The scan */}
        {scan > 0 && scan < 1 && (
          <div style={{ position: "absolute", left: 0, right: 0, top: scan * AD.h - 120, height: 120, background: "linear-gradient(180deg, rgba(141,156,247,0) 0%, rgba(141,156,247,0.28) 100%)", borderBottom: "3px solid #b8c2fb" }} />
        )}
      </div>
      <span style={{ position: "absolute", left: AD_END.left, top: adTop + AD.h + 20, fontSize: 18, fontWeight: 700, color: DARK.soft, opacity: move }}>Made by Prodo for Royal Gypsy</span>

      <svg width={1920} height={1080} style={{ position: "absolute", inset: 0 }}>
        {box(PRICE, priceAt)}
        {box(CLAIM, claimAt)}
        <Connector from={{ x: adLeft + PRICE.x + PRICE.w, y: adTop + PRICE.y + PRICE.h / 2 }} to={{ x: CARD_LEFT, y: 230 }} t={prog(f, priceAt + 4, 12)} />
        <Connector from={{ x: adLeft + CLAIM.x + CLAIM.w, y: adTop + CLAIM.y + CLAIM.h / 2 }} to={{ x: CARD_LEFT, y: 485 }} t={prog(f, claimAt + 4, 12)} />
      </svg>

      <span style={{ position: "absolute", left: CARD_LEFT, top: 104, fontSize: 15, fontWeight: 800, letterSpacing: "0.14em", color: DARK.faint, opacity: prog(f, priceAt, 10) }}>FACT CHECK</span>

      {/* The price, traced to the product */}
      <div style={card(150, priceAt + 4)}>
        <div style={{ background: UI.surface, borderRadius: 18, padding: "20px 24px", boxShadow: SHADOW.float, display: "flex", alignItems: "center", gap: 22, color: UI.ink }}>
          <div style={{ display: "flex", flexDirection: "column", gap: 6, flex: 1 }}>
            <span style={{ fontSize: 13, fontWeight: 800, letterSpacing: "0.1em", color: UI.faint }}>PRICE</span>
            <span style={{ fontSize: 46, fontWeight: 800, letterSpacing: "-0.03em", lineHeight: 1 }}>₪1,790</span>
            <span style={{ fontSize: 15, color: UI.muted }}>Wings of Avalon · from your product details</span>
          </div>
          <Badge tone={confirmed(ownAt) ? "success" : "neutral"} icon={confirmed(ownAt) ? Check : undefined} size={15}>
            {confirmed(ownAt) ? "Your fact" : "Checking…"}
          </Badge>
        </div>
      </div>

      {/* The words, traced to the product page */}
      <div style={card(405, claimAt + 4)}>
        <div style={{ background: UI.surface, borderRadius: 18, padding: "20px 24px", boxShadow: SHADOW.float, display: "flex", alignItems: "center", gap: 22, color: UI.ink }}>
          <div style={{ display: "flex", flexDirection: "column", gap: 6, flex: 1 }}>
            <span style={{ fontSize: 13, fontWeight: 800, letterSpacing: "0.1em", color: UI.faint }}>CLAIM</span>
            <span style={{ fontSize: 22, fontWeight: 700, lineHeight: 1.3 }}>“Light glam evening kaftan with wing-like sleeves”</span>
            <span style={{ fontSize: 15, color: UI.muted }}>From your product page · royal-gypsy.com</span>
          </div>
          <Badge tone={confirmed(factsAt) ? "success" : "neutral"} icon={confirmed(factsAt) ? Check : undefined} size={15}>
            {confirmed(factsAt) ? "Your fact" : "Checking…"}
          </Badge>
        </div>
      </div>

      {/* An invented claim never makes it */}
      <div style={card(680, nothingAt - 2)}>
        <div style={{ background: UI.surface, borderRadius: 18, padding: "20px 24px", boxShadow: SHADOW.float, border: `2px solid ${f >= upAt ? "rgba(180,35,24,0.5)" : "transparent"}`, display: "flex", alignItems: "center", gap: 22, color: UI.ink }}>
          <div style={{ display: "flex", flexDirection: "column", gap: 6, flex: 1 }}>
            <span style={{ fontSize: 13, fontWeight: 800, letterSpacing: "0.1em", color: UI.faint }}>CLAIM</span>
            <span style={{ position: "relative", fontSize: 22, fontWeight: 700, lineHeight: 1.3, color: f >= upAt ? UI.faint : UI.ink, alignSelf: "flex-start" }}>
              “Israel's best-selling kaftan”
              <span style={{ position: "absolute", left: 0, top: "52%", height: 3, width: `${strike * 100}%`, background: UI.danger, borderRadius: 2 }} />
            </span>
            <span style={{ fontSize: 15, color: UI.muted }}>No source in your brand data</span>
          </div>
          <span style={{ opacity: prog(f, upAt, 6), transform: `scale(${mix(1.3, 1, prog(f, upAt, 8, OUT))})` }}>
            <Badge tone="danger" icon={X} size={15}>
              Blocked
            </Badge>
          </span>
        </div>
      </div>

      <Sfx at={6} name="k-scroll_003" volume={0.3} />
      <Sfx at={priceAt} name="tick" volume={0.25} />
      <Sfx at={priceAt + 4} name="k-maximize_004" volume={0.3} />
      <Sfx at={claimAt} name="tick" volume={0.25} />
      <Sfx at={claimAt + 4} name="pop" volume={0.3} />
      <Sfx at={ownAt} name="k-confirmation_002" volume={0.35} />
      <Sfx at={factsAt} name="k-confirmation_004" volume={0.25} />
      <Sfx at={nothingAt - 2} name="k-toggle_002" volume={0.3} />
      <Sfx at={upAt - 6} name="k-glitch_001" volume={0.3} />
      <Sfx at={upAt} name="k-drop_003" volume={0.35} />
      <Sfx at={S.frames - 12} name="whoosh" volume={0.45} />
    </AbsoluteFill>
  );
}
