// 34.8–43.1 s. "Every price is real. Nothing is made up." (Comet's real BLIZZARD ad, its printed price traced to its
// own product, an invented claim blocked) and "It learns what works, and never goes over your budget." (results
// climbing week on week; credits against the budget line, never past it).
import { AbsoluteFill, Img, interpolate, useCurrentFrame } from "remotion";
import { evolvePath } from "@remotion/paths";
import { ArrowUpRight, Check, Coins, ShieldCheck, Sparkles, X } from "lucide-react";
import { FONT, LIGHT, OUT, UI } from "../../theme";
import { CLAMP, count, css, enter, mix, prog, spr } from "../../../../engine/motion";
import { Sfx, useScene } from "../../../../engine/film";
import { Badge, IconTile } from "../../ui/kit";
import { asset } from "../../asset";

const AD = { x: 330, y: 120, w: 672, h: 840 };
/** "BLIZZARD / Aeres / 109 USD" on the ad, in its own pixels at this size */
const PRICE = { x: 18, y: 214, w: 400, h: 56 };

export function Facts() {
  const f = useCurrentFrame();
  const S = useScene("facts");
  const priceAt = S.word(1);
  const nothingAt = S.word(4);
  const madeAt = S.word(6);
  const box = prog(f, priceAt, 9);
  const strike = prog(f, madeAt - 2, 8);
  const leave = prog(f, S.frames - 8, 8);
  return (
    <AbsoluteFill style={{ fontFamily: FONT, opacity: 1 - leave }}>
      <div style={{ position: "absolute", left: AD.x, top: AD.y, width: AD.w, height: AD.h, borderRadius: 22, overflow: "hidden", boxShadow: LIGHT.lift, ...css(enter(f, 0, { x: -50, y: 0, scale: 0.95, dur: 14 })) }}>
        <Img src={asset("demo/comet-ad-34d368.jpg")} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
        <div style={{ position: "absolute", left: PRICE.x, top: PRICE.y, width: PRICE.w, height: PRICE.h, borderRadius: 12, border: `4px solid ${LIGHT.accent}`, background: "rgba(47,69,197,0.10)", opacity: box, transform: `scale(${mix(1.25, 1, box)})` }} />
      </div>
      <div style={{ position: "absolute", left: 1090, top: 300, width: 520, padding: "22px 26px", borderRadius: 20, background: UI.surface, boxShadow: LIGHT.lift, display: "flex", flexDirection: "column", gap: 10, color: UI.ink, ...css(enter(f, priceAt + 4, { x: 50, y: 0, dur: 12 })) }}>
        <span style={{ fontSize: 14, fontWeight: 800, letterSpacing: "0.1em", color: UI.faint }}>PRICE ON THE AD</span>
        <span style={{ fontSize: 56, fontWeight: 800, letterSpacing: "-0.03em", lineHeight: 1 }}>$109</span>
        <span>
          <Badge tone="success" icon={Check} size={16}>Comet&apos;s real price for BLIZZARD</Badge>
        </span>
      </div>
      <div style={{ position: "absolute", left: 1090, top: 560, width: 520, padding: "22px 26px", borderRadius: 20, background: UI.surface, boxShadow: LIGHT.lift, border: `2px solid ${f >= madeAt ? "rgba(180,35,24,0.45)" : "transparent"}`, display: "flex", flexDirection: "column", gap: 12, color: UI.ink, ...css(enter(f, nothingAt - 2, { x: 50, y: 0, dur: 12 })) }}>
        <span style={{ fontSize: 14, fontWeight: 800, letterSpacing: "0.1em", color: UI.faint }}>MADE-UP CLAIM</span>
        <span style={{ position: "relative", alignSelf: "flex-start", fontSize: 30, fontWeight: 800, color: f >= madeAt ? UI.faint : UI.ink }}>
          “The best sneaker ever”
          <span style={{ position: "absolute", left: 0, top: "52%", height: 4, width: `${strike * 100}%`, background: LIGHT.danger, borderRadius: 2 }} />
        </span>
        <span style={{ opacity: prog(f, madeAt + 4, 6), transform: `scale(${mix(1.3, 1, prog(f, madeAt + 4, 8, OUT))})`, transformOrigin: "0 50%" }}>
          <Badge tone="danger" icon={X} size={16}>Blocked: no source</Badge>
        </span>
      </div>
      <Sfx at={0} name="k-maximize_004" volume={0.5} />
      <Sfx at={priceAt} name="tick" volume={0.6} />
      <Sfx at={priceAt + 4} name="k-confirmation_002" volume={0.5} />
      <Sfx at={nothingAt - 2} name="k-toggle_002" volume={0.5} />
      <Sfx at={madeAt + 4} name="k-drop_003" volume={0.5} />
    </AbsoluteFill>
  );
}

const POINTS = [0.14, 0.22, 0.19, 0.33, 0.38, 0.35, 0.5, 0.57, 0.54, 0.68, 0.76, 0.74, 0.88, 0.95];
const CW = 600;
const CH = 230;
const LINE = POINTS.map((v, i) => {
  const x = (i / (POINTS.length - 1)) * CW;
  const y = CH - v * CH;
  if (!i) return `M ${x} ${y}`;
  const px = ((i - 1) / (POINTS.length - 1)) * CW;
  const mx = (px + x) / 2;
  return `C ${mx} ${CH - POINTS[i - 1] * CH}, ${mx} ${y}, ${x} ${y}`;
}).join(" ");

export function Smart() {
  const f = useCurrentFrame();
  const S = useScene("smart");
  const learnsAt = S.word(1);
  const neverAt = S.word(5);
  const budgetAt = S.word(9);
  const draw = prog(f, learnsAt, 32, (t) => 1 - (1 - t) ** 2);
  const path = evolvePath(Math.max(0.0001, draw), LINE);
  const fill = prog(f, neverAt - 4, 24, OUT);
  const pulse = interpolate(f, [budgetAt, budgetAt + 5, budgetAt + 20], [0, 1, 0.3], CLAMP);
  const shield = spr(f, neverAt + 4, { damping: 12, stiffness: 220 });
  const leave = prog(f, S.frames - 8, 8);
  const card = { position: "absolute" as const, top: 250, width: 780, height: 560, padding: 34, borderRadius: 26, background: UI.surface, boxShadow: LIGHT.lift, color: UI.ink, display: "flex", flexDirection: "column" as const, gap: 22 };
  return (
    <AbsoluteFill style={{ fontFamily: FONT, opacity: 1 - leave }}>
      <div style={{ ...card, left: 150, ...css(enter(f, learnsAt - 4, { y: 60, dur: 14 })) }}>
        <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
          <IconTile icon={Sparkles} size={50} />
          <span style={{ fontSize: 30, fontWeight: 800, letterSpacing: "-0.02em" }}>What&apos;s working</span>
          <span style={{ marginLeft: "auto" }}>
            <Badge tone="success" icon={ArrowUpRight} size={15}>Reach, week on week</Badge>
          </span>
        </div>
        <svg width={CW + 20} height={CH + 30} style={{ overflow: "visible", alignSelf: "center" }}>
          <defs>
            <linearGradient id="smartArea" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={UI.primary} stopOpacity={0.22} />
              <stop offset="100%" stopColor={UI.primary} stopOpacity={0} />
            </linearGradient>
            <clipPath id="smartReveal">
              <rect x={0} y={-20} width={CW * draw + 2} height={CH + 40} />
            </clipPath>
          </defs>
          <path d={`${LINE} L ${CW} ${CH} L 0 ${CH} Z`} fill="url(#smartArea)" clipPath="url(#smartReveal)" />
          <path d={LINE} fill="none" stroke={UI.primary} strokeWidth={5} strokeLinecap="round" strokeDasharray={path.strokeDasharray} strokeDashoffset={path.strokeDashoffset} />
          {draw > 0.98 && <circle cx={CW} cy={CH - POINTS[POINTS.length - 1] * CH} r={9} fill={UI.primary} stroke="#fff" strokeWidth={3} />}
        </svg>
        <div style={{ display: "flex", alignItems: "center", gap: 14, padding: "16px 18px", borderRadius: 16, background: UI.primarySoft, fontSize: 20, fontWeight: 700, color: UI.primaryInk, opacity: prog(f, S.word(3), 10) }}>
          ↻ Next week&apos;s plan is built on what worked
        </div>
      </div>
      <div style={{ ...card, left: 990, ...css(enter(f, neverAt - 6, { y: 60, dur: 14 })) }}>
        <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
          <IconTile icon={Coins} size={50} />
          <span style={{ fontSize: 30, fontWeight: 800, letterSpacing: "-0.02em" }}>Your budget</span>
        </div>
        <div style={{ display: "flex", alignItems: "baseline", gap: 12, marginTop: 30 }}>
          <span style={{ fontSize: 84, fontWeight: 800, letterSpacing: "-0.04em", lineHeight: 1, fontVariantNumeric: "tabular-nums" }}>{Math.round(count(f, neverAt - 4, 24, 244))}</span>
          <span style={{ fontSize: 24, fontWeight: 650, color: UI.muted }}>of 900 credits this month</span>
        </div>
        <div style={{ position: "relative", height: 30, borderRadius: 99, background: UI.sunken, border: `1px solid ${UI.line}` }}>
          <div style={{ width: `${27 * fill}%`, height: "100%", borderRadius: 99, background: `linear-gradient(90deg, ${UI.primary}, #7b8cf5)` }} />
          <div style={{ position: "absolute", right: -2, top: -16, bottom: -16, width: 5, borderRadius: 4, background: LIGHT.ink, boxShadow: `0 0 0 ${7 * pulse}px rgba(47,69,197,${0.25 * pulse})` }} />
        </div>
        <span style={{ alignSelf: "flex-end", opacity: Math.min(1, shield * 2), transform: `scale(${mix(0.6, 1, Math.min(1.1, shield))})`, transformOrigin: "100% 50%" }}>
          <Badge tone="success" icon={ShieldCheck} size={20}>Never goes over</Badge>
        </span>
        <div style={{ marginTop: "auto", display: "flex", alignItems: "center", gap: 12, fontSize: 20, fontWeight: 700, color: UI.success }}>
          <ShieldCheck size={24} /> Nothing starts without enough credits.
        </div>
      </div>
      <Sfx at={learnsAt - 4} name="k-maximize_004" volume={0.5} />
      <Sfx at={learnsAt} name="swoosh" volume={0.4} />
      <Sfx at={neverAt - 6} name="k-maximize_008" volume={0.45} />
      <Sfx at={neverAt + 4} name="k-confirmation_002" volume={0.5} />
    </AbsoluteFill>
  );
}
