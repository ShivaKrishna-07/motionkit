// Version 2. "Prodo learns your business: your products, your photos and videos, even your competitors."
// Royal Gypsy's shop is scanned and what Prodo really found flows into three plain cards, each as it's named:
// their 7 products with prices, their 8 product photos, and the 4 competitors it studied.
import type { ReactNode } from "react";
import { AbsoluteFill, Img, useCurrentFrame } from "remotion";
import { Check, Film, Images, Loader2, Lock, ShoppingBag, Target, type LucideIcon } from "lucide-react";
import { FONT, LIGHT, OUT, SERIF, UI } from "../../theme";
import { both, css, enter, exit, mix, prog, spr } from "../../../../engine/motion";
import { Sfx, useScene } from "../../../../engine/film";
import { Badge, IconTile } from "../../ui/kit";
import { asset } from "../../asset";

const SITE = { x: 110, y: 170, w: 620, h: 800 };
const PRODUCTS = [
  { name: "Wings of Avalon", price: "₪1,790", img: "rgp-5.jpg" },
  { name: "Holly", price: "₪1,400", img: "rgp-6.jpg" },
  { name: "Muslin Royal Kimono", price: "₪2,180", img: "rgp-3.jpg" },
  { name: "Indi", price: "₪2,190", img: "rgp-2.jpg" },
];
const CARDS = { x: 790, w: 1020 };

function ResultCard({ y, h, icon, title, badge, f, at, children }: { y: number; h: number; icon: LucideIcon; title: string; badge: string; f: number; at: number; children: ReactNode }) {
  const look = enter(f, at, { x: 60, y: 0, scale: 0.97, dur: 14 });
  return (
    <div style={{ position: "absolute", left: CARDS.x, top: y, width: CARDS.w, height: h, background: UI.surface, borderRadius: 20, boxShadow: LIGHT.lift, padding: "20px 24px", display: "flex", flexDirection: "column", gap: 14, color: UI.ink, ...css(look) }}>
      <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
        <IconTile icon={icon} size={44} />
        <span style={{ fontSize: 25, fontWeight: 800, letterSpacing: "-0.02em" }}>{title}</span>
        <div style={{ flex: 1 }} />
        <Badge tone="success" icon={Check} size={14}>{badge}</Badge>
      </div>
      {children}
    </div>
  );
}

export function Scan() {
  const f = useCurrentFrame();
  const S = useScene("scan");
  const productsAt = S.word(5) - 2;
  const photosAt = S.word(7) - 2;
  const videosAt = S.word(9);
  const rivalsAt = S.word(12) - 2;
  const done = f >= rivalsAt + 30;
  const site = both(enter(f, 0, { y: 60, dur: 16 }), exit(f, S.frames, { dur: 10, y: -30 }));
  const leave = prog(f, S.frames - 10, 10);
  // The scan line runs down the page again and again until the work is done
  const sweep = ((f - 6) % 64) / 64;

  return (
    <AbsoluteFill style={{ fontFamily: FONT, opacity: 1 - leave * 0.9 }}>
      {/* Status */}
      <div style={{ position: "absolute", left: SITE.x, top: 92, display: "flex", alignItems: "center", gap: 14, fontSize: 30, fontWeight: 800, letterSpacing: "-0.02em", color: LIGHT.ink, ...css(enter(f, 0, { y: 20 })) }}>
        {done ? <Check size={30} color={UI.success} strokeWidth={3} /> : <Loader2 size={30} color={LIGHT.accent} strokeWidth={3} style={{ transform: `rotate(${f * 12}deg)` }} />}
        {done ? "Learned royal-gypsy.com" : "Learning royal-gypsy.com…"}
      </div>

      {/* Their shop, being read */}
      <div style={{ position: "absolute", left: SITE.x, top: SITE.y, width: SITE.w, height: SITE.h, borderRadius: 22, overflow: "hidden", background: "#fff", boxShadow: LIGHT.lift, ...css(site) }}>
        <div style={{ height: 50, display: "flex", alignItems: "center", gap: 14, padding: "0 18px", borderBottom: `1px solid ${UI.line}`, background: UI.surface }}>
          <div style={{ display: "flex", gap: 7 }}>
            {["#ff5f57", "#febc2e", "#28c840"].map((c) => (
              <span key={c} style={{ width: 11, height: 11, borderRadius: 99, background: c }} />
            ))}
          </div>
          <span style={{ flex: 1, display: "flex", alignItems: "center", gap: 8, padding: "6px 14px", borderRadius: 99, background: UI.sunken, fontSize: 15, fontWeight: 600, color: UI.muted }}>
            <Lock size={13} /> royal-gypsy.com
          </span>
        </div>
        <div style={{ position: "relative", padding: "18px 22px" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <span style={{ fontFamily: SERIF, fontSize: 24, letterSpacing: "0.2em", color: "#1d1d1f" }}>ROYAL GYPSY</span>
            <span style={{ fontSize: 13, color: UI.muted, display: "flex", gap: 16 }}>
              <span>Kaftans</span>
              <span>Capes</span>
              <span>Dresses</span>
              <span>About</span>
            </span>
          </div>
          <div style={{ position: "relative", marginTop: 16, height: 250, borderRadius: 12, overflow: "hidden" }}>
            <Img src={asset("ads/rgp-1.jpg")} style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: "50% 30%" }} />
            <div style={{ position: "absolute", inset: 0, background: "linear-gradient(90deg, rgba(0,0,0,0.45), rgba(0,0,0,0) 60%)" }} />
            <span style={{ position: "absolute", left: 22, bottom: 22, fontFamily: SERIF, fontSize: 34, color: "#fff", lineHeight: 1.1 }}>
              Feel good –<br />do good.
            </span>
          </div>
          <span style={{ display: "block", marginTop: 18, fontSize: 14, fontWeight: 800, letterSpacing: "0.12em", color: UI.muted }}>BESTSELLERS</span>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14, marginTop: 12 }}>
            {PRODUCTS.map((p, i) => {
              const ring = prog(f, productsAt + i * 4, 8);
              return (
                <div key={p.name} style={{ position: "relative", borderRadius: 12, overflow: "hidden", border: `1px solid ${UI.line}`, boxShadow: `0 0 0 ${3 * ring}px rgba(47,69,197,${0.85 * ring})` }}>
                  <Img src={asset(`ads/${p.img}`)} style={{ width: "100%", height: 150, objectFit: "cover", objectPosition: "50% 25%", display: "block" }} />
                  <div style={{ padding: "8px 10px", display: "flex", justifyContent: "space-between", fontSize: 13, fontWeight: 700 }}>
                    <span>{p.name}</span>
                    <span style={{ color: UI.muted }}>{p.price}</span>
                  </div>
                </div>
              );
            })}
          </div>
          {/* The scan line */}
          {!done && <div style={{ position: "absolute", left: 0, right: 0, top: -60 + sweep * 800, height: 90, background: "linear-gradient(180deg, rgba(47,69,197,0) 0%, rgba(47,69,197,0.12) 100%)", borderBottom: `2px solid ${LIGHT.accent}` }} />}
        </div>
      </div>

      {/* What it found flows out of the page */}
      <svg width={1920} height={1080} style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
        {[productsAt, photosAt, rivalsAt].flatMap((at, k) =>
          [0, 1, 2, 3, 4].map((j) => {
            const t = prog(f, at - 12 + j * 2, 14, OUT);
            if (t <= 0 || t >= 1) return null;
            const from = { x: SITE.x + SITE.w - 10, y: 320 + j * 120 };
            const to = { x: CARDS.x + 10, y: [240, 520, 780][k] + j * 18 };
            const x = mix(from.x, to.x, t);
            const y = mix(from.y, to.y, t) - Math.sin(t * Math.PI) * 40;
            return <circle key={`${k}-${j}`} cx={x} cy={y} r={5} fill={LIGHT.accent} opacity={0.9 * Math.sin(t * Math.PI)} />;
          })
        )}
      </svg>

      <ResultCard y={170} h={260} icon={ShoppingBag} title="Your products" badge="7 found" f={f} at={productsAt}>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
          {PRODUCTS.map((p, i) => (
            <div key={p.name} style={{ display: "flex", alignItems: "center", gap: 12, padding: 8, borderRadius: 12, background: UI.sunken, ...css(enter(f, productsAt + 4 + i * 4, { y: 14, dur: 10 })) }}>
              <Img src={asset(`ads/${p.img}`)} style={{ width: 52, height: 52, borderRadius: 10, objectFit: "cover", objectPosition: "50% 25%" }} />
              <span style={{ flex: 1, fontSize: 18, fontWeight: 700 }}>{p.name}</span>
              <span style={{ fontSize: 18, fontWeight: 800, color: LIGHT.accent, marginRight: 8 }}>{p.price}</span>
            </div>
          ))}
        </div>
      </ResultCard>

      <ResultCard y={456} h={250} icon={Images} title="Your photos and videos" badge="8 photos" f={f} at={photosAt}>
        <div style={{ display: "flex", gap: 10 }}>
          {Array.from({ length: 8 }, (_, i) => {
            const t = spr(f, photosAt + 4 + i * 2.5, { damping: 14, stiffness: 190 });
            return <Img key={i} src={asset(`ads/rgp-${i + 1}.jpg`)} style={{ width: 112, height: 96, borderRadius: 10, objectFit: "cover", objectPosition: "50% 25%", opacity: Math.min(1, t * 2), transform: `scale(${mix(0.6, 1, t)})` }} />;
          })}
        </div>
        <span style={{ display: "flex", alignItems: "center", gap: 10, fontSize: 17, fontWeight: 700, color: UI.inkSoft, ...css(enter(f, videosAt, { y: 12, dur: 10 })) }}>
          <Film size={20} color={LIGHT.accent} /> Watches your videos for their best moments
        </span>
      </ResultCard>

      <ResultCard y={732} h={238} icon={Target} title="Your competitors" badge="4 studied" f={f} at={rivalsAt}>
        <div style={{ display: "flex", gap: 12, alignItems: "center" }}>
          {[0, 1, 2, 3].map((i) => {
            const t = spr(f, rivalsAt + 4 + i * 3, { damping: 14, stiffness: 180 });
            return (
              <div key={i} style={{ width: 92, height: 112, borderRadius: 10, background: ["#efe6da", "#e3e8f1", "#f1e4e4", "#e6efe6"][i], border: `1px solid ${UI.line}`, display: "grid", placeItems: "center", opacity: Math.min(1, t * 2), transform: `translateY(${mix(20, 0, t)}px) rotate(${(i - 1.5) * 3}deg)` }}>
                <span style={{ fontSize: 12, fontWeight: 800, letterSpacing: "0.08em", color: UI.faint }}>THEIR AD</span>
              </div>
            );
          })}
          <div style={{ display: "flex", flexDirection: "column", gap: 10, marginLeft: 18 }}>
            {["Their best ads", "Their top posts", "Gaps you can win"].map((c, i) => (
              <span key={c} style={{ ...css(enter(f, rivalsAt + 12 + i * 5, { x: 24, y: 0, dur: 10 })) }}>
                <Badge tone="primary" size={16}>{c}</Badge>
              </span>
            ))}
          </div>
        </div>
      </ResultCard>

      <Sfx at={2} name="k-maximize_004" volume={0.4} />
      <Sfx at={10} name="k-scroll_003" volume={0.25} />
      <Sfx at={productsAt} name="pop" volume={0.4} />
      <Sfx at={photosAt} name="k-pluck_001" volume={0.4} />
      <Sfx at={videosAt} name="tick" volume={0.25} />
      <Sfx at={rivalsAt} name="k-drop_003" volume={0.4} />
      <Sfx at={rivalsAt + 30} name="k-confirmation_002" volume={0.35} />
    </AbsoluteFill>
  );
}
