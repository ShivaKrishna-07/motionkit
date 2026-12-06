// 16.5–22.2 s. "Give it your website. It learns your products, your style, and your competitors." Comet's site is
// typed in; three cards fan out as they're named: its real products and prices, its brand colours and type
// (from its brand kit), and what it learned from competitors.
import type { ReactNode } from "react";
import { AbsoluteFill, Img, interpolate, useCurrentFrame } from "remotion";
import { Check, Loader2, Lock, Palette, ShoppingBag, Target, type LucideIcon } from "lucide-react";
import { FONT, LIGHT, POPPINS, UI } from "../../theme";
import { CLAMP, css, enter, exit, both, mix, prog, spr, Stage, typed } from "../../../../engine/motion";
import { Sfx, useScene } from "../../../../engine/film";
import { Badge, IconTile } from "../../ui/kit";
import { asset } from "../../asset";

const SITE = "wearcomet.com";
const PRODUCTS = [
  { name: "X Lows CHESTNUT", price: "$99", img: "demo/comet-product-6.jpg" },
  { name: "Apex HOTROD", price: "$109", img: "demo/comet-product-3.jpg" },
  { name: "BLIZZARD", price: "$109", img: "demo/comet-product-5.jpg" },
  { name: "Aeres DRIFTWOOD", price: "$109", img: "demo/comet-product-8.jpg" },
];
/** Comet's brand kit, as Prodo found it */
const PALETTE = ["#000000", "#ebef29", "#d32f2f", "#2765fa", "#7b3f00", "#ff5271"];

function Card({ x, turn, at, f, icon, title, badge, children }: { x: number; turn: number; at: number; f: number; icon: LucideIcon; title: string; badge: string; children: ReactNode }) {
  const t = spr(f, at, { damping: 16, stiffness: 150 });
  return (
    <div style={{ position: "absolute", left: x, top: 300, width: 520, height: 520, padding: 26, borderRadius: 24, background: UI.surface, boxShadow: LIGHT.lift, color: UI.ink, display: "flex", flexDirection: "column", gap: 18, opacity: Math.min(1, t * 2), transform: `translateY(${mix(160, 0, t)}px) rotateY(${turn}deg) scale(${mix(0.85, 1, t)})` }}>
      <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
        <IconTile icon={icon} size={46} />
        <span style={{ fontSize: 26, fontWeight: 800, letterSpacing: "-0.02em" }}>{title}</span>
        <span style={{ marginLeft: "auto" }}>
          <Badge tone="success" icon={Check} size={14}>{badge}</Badge>
        </span>
      </div>
      {children}
    </div>
  );
}

export function Learns() {
  const f = useCurrentFrame();
  const S = useScene("learns");
  const typeAt = S.word(3);
  const productsAt = S.word(7) - 2;
  const styleAt = S.word(9) - 2;
  const rivalsAt = S.word(12) - 2;
  const text = typed(SITE, f, typeAt, 2);
  const done = f > rivalsAt + 24;
  const look = both(enter(f, 0, { y: 40, dur: 14 }), exit(f, S.frames, { dur: 9, y: -30 }));

  return (
    <AbsoluteFill style={{ fontFamily: FONT, opacity: look.opacity }}>
      {/* The website */}
      <div style={{ position: "absolute", left: 960 - 400, top: 130, width: 800, height: 84, borderRadius: 999, background: UI.surface, boxShadow: LIGHT.lift, display: "flex", alignItems: "center", gap: 14, padding: "0 30px", ...css(enter(f, 2, { y: 30 })) }}>
        <Lock size={22} color={UI.muted} />
        <span style={{ fontSize: 30, fontWeight: 700, color: UI.ink }}>
          <span style={{ color: UI.faint }}>https://</span>
          {text}
          {text.length < SITE.length && Math.floor(f / 8) % 2 === 0 && <span style={{ display: "inline-block", width: 3, height: 30, background: UI.ink, marginLeft: 2, verticalAlign: "middle" }} />}
        </span>
        <span style={{ marginLeft: "auto", display: "flex", alignItems: "center", gap: 8, fontSize: 19, fontWeight: 800, color: done ? UI.success : LIGHT.accent, opacity: prog(f, typeAt + SITE.length * 2, 6) }}>
          {done ? <Check size={22} strokeWidth={3} /> : <Loader2 size={22} style={{ transform: `rotate(${f * 12}deg)` }} />}
          {done ? "Learned" : "Learning…"}
        </span>
      </div>

      <Stage rx={4} perspective={1600} scale={interpolate(f, [0, S.frames], [0.98, 1.03], CLAMP)}>
        <Card x={70} turn={12} at={productsAt} f={f} icon={ShoppingBag} title="Your products" badge="5 found">
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
            {PRODUCTS.map((p, i) => (
              <div key={p.name} style={{ borderRadius: 14, background: UI.sunken, padding: 10, ...css(enter(f, productsAt + 4 + i * 3, { y: 14, dur: 10 })) }}>
                <Img src={asset(p.img)} style={{ width: "100%", height: 112, objectFit: "contain", borderRadius: 10, background: "#fff" }} />
                <div style={{ display: "flex", justifyContent: "space-between", marginTop: 8, fontSize: 15, fontWeight: 700 }}>
                  <span style={{ whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{p.name}</span>
                  <span style={{ color: LIGHT.accent, fontWeight: 800 }}>{p.price}</span>
                </div>
              </div>
            ))}
          </div>
        </Card>
        <Card x={700} turn={0} at={styleAt} f={f} icon={Palette} title="Your style" badge="Brand kit">
          <div style={{ fontFamily: POPPINS, fontSize: 78, letterSpacing: "-0.01em", textAlign: "center", margin: "8px 0" }}>COMET</div>
          <div style={{ display: "flex", justifyContent: "center", gap: 12 }}>
            {PALETTE.map((c, i) => {
              const t = spr(f, styleAt + 6 + i * 3, { damping: 12, stiffness: 220 });
              return <span key={c} style={{ width: 54, height: 54, borderRadius: 99, background: c, border: "3px solid #fff", boxShadow: "0 4px 12px rgba(21,23,28,0.2)", transform: `scale(${t})` }} />;
            })}
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 16, padding: "14px 18px", borderRadius: 14, background: UI.sunken, opacity: prog(f, styleAt + 18, 10) }}>
            <span style={{ fontFamily: POPPINS, fontSize: 52, lineHeight: 1 }}>Aa</span>
            <div style={{ display: "flex", flexDirection: "column", gap: 3 }}>
              <span style={{ fontSize: 18, fontWeight: 800 }}>Poppins</span>
              <span style={{ fontSize: 15, color: UI.muted }}>with Montserrat for body text</span>
            </div>
          </div>
        </Card>
        <Card x={1330} turn={-12} at={rivalsAt} f={f} icon={Target} title="Your competitors" badge="Studied">
          <div style={{ position: "relative", height: 190 }}>
            {[0, 1, 2, 3].map((i) => {
              const t = spr(f, rivalsAt + 4 + i * 3, { damping: 14, stiffness: 180 });
              return (
                <div key={i} style={{ position: "absolute", left: 40 + i * 92, top: 10, width: 120, height: 160, borderRadius: 12, background: ["#e9e4dc", "#dfe6ef", "#efe2e2", "#e4ece4"][i], border: `1px solid ${UI.line}`, boxShadow: "0 8px 18px rgba(21,23,28,0.12)", display: "grid", placeItems: "center", opacity: Math.min(1, t * 2), transform: `rotate(${(i - 1.5) * 6}deg) translateY(${mix(30, 0, t)}px)` }}>
                  <span style={{ fontSize: 12, fontWeight: 800, letterSpacing: "0.1em", color: UI.faint }}>THEIR AD</span>
                </div>
              );
            })}
          </div>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 10 }}>
            {["Their best ads", "Their top hooks", "Gaps you can win"].map((c, i) => (
              <span key={c} style={css(enter(f, rivalsAt + 12 + i * 4, { y: 10, dur: 10 }))}>
                <Badge tone="primary" size={16}>{c}</Badge>
              </span>
            ))}
          </div>
        </Card>
      </Stage>

      {Array.from({ length: 7 }, (_, i) => (
        <Sfx key={i} at={typeAt + i * 4} name={`key-${(i % 6) + 1}`} volume={0.5} />
      ))}
      <Sfx at={productsAt} name="pop" volume={0.5} />
      <Sfx at={styleAt} name="k-pluck_001" volume={0.5} />
      <Sfx at={rivalsAt} name="k-drop_003" volume={0.5} />
      <Sfx at={rivalsAt + 24} name="k-confirmation_002" volume={0.5} />
    </AbsoluteFill>
  );
}
