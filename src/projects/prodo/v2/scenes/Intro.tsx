// Version 2's opening, no voice, on the music's beat. A feed fills itself with Royal Gypsy's real posts while
// "7 posts. 6 platforms. Zero clicks." slam in; the camera pulls back to six phones posting on every platform;
// "Who made all this?"; everything falls into the coral dot that becomes Prodo's logo on the drop.
import { AbsoluteFill, Img, interpolate, Sequence, useCurrentFrame } from "remotion";
import { Video } from "@remotion/media";
import { Check } from "lucide-react";
import { BEAT, FPS } from "../timeline.js";
import { FONT, IN, LIGHT, MARK, OUT, UI } from "../../theme";
import { CLAMP, mix, prog, spr } from "../../../../engine/motion";
import { Sfx } from "../../../../engine/film";
import { BRANDS, BrandTile, type Brand } from "../../ui/brands";
import { asset } from "../../asset";

/** Frame of beat k (the music's grid starts 0.011 s in) */
const b = (k: number) => Math.round((0.011 + k * BEAT) * FPS);
const FEED = ["083", "076", "091", "080", "078", "077", "093", "079", "090"];
const OLD = ["082", "006", "003"];
const WORDS = [
  { text: "7 posts.", at: 2 },
  { text: "6 platforms.", at: 5 },
  { text: "Zero clicks.", at: 8, accent: true },
];
const TOASTS: { brand: Brand; when: string; at: number }[] = [
  { brand: "instagram", when: "Mon 6:30 PM", at: 2 },
  { brand: "tiktok", when: "Tue 7:00 PM", at: 5 },
  { brand: "youtube", when: "Thu 7:30 PM", at: 8 },
];
const PHONES: { brand: Brand; media: string; video?: boolean }[] = [
  { brand: "instagram", media: "ads/083.jpg" },
  { brand: "tiktok", media: "videos/064.mp4", video: true },
  { brand: "youtube", media: "videos/016.mp4", video: true },
  { brand: "facebook", media: "ads/091.jpg" },
  { brand: "linkedin", media: "ads/038.jpg" },
  { brand: "x", media: "ads/029.jpg" },
];

function Feed({ f }: { f: number }) {
  const posted = FEED.filter((_, i) => f >= b(i + 1)).length;
  return (
    <div style={{ width: 400, height: 820, borderRadius: 56, background: "#0b0c10", padding: 11, boxShadow: "0 50px 100px rgba(21,23,28,0.28)" }}>
      <div style={{ width: 378, height: 798, borderRadius: 46, background: "#fff", overflow: "hidden", fontFamily: FONT, color: UI.ink }}>
        <div style={{ height: 46 }} />
        <div style={{ display: "flex", alignItems: "center", gap: 16, padding: "6px 18px 14px" }}>
          <span style={{ width: 74, height: 74, borderRadius: 99, background: "#81a2d0", color: "#fff", display: "grid", placeItems: "center", fontWeight: 800, fontSize: 24, boxShadow: "0 0 0 3px #fff, 0 0 0 5px #d6249f" }}>RG</span>
          <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
            <span style={{ fontSize: 19, fontWeight: 800 }}>royalgypsy</span>
            <span style={{ fontSize: 15, color: UI.muted }}>
              <b style={{ color: UI.ink, fontVariantNumeric: "tabular-nums" }}>{41 + posted}</b> posts
            </span>
          </div>
          <div style={{ flex: 1 }} />
          <BrandTile brand="instagram" size={34} />
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 3 }}>
          {Array.from({ length: 12 }, (_, i) => {
            // Newest first: post n lands in cell 0 and pushes the rest along
            const index = posted - 1 - i;
            const id = index >= 0 ? FEED[index] : OLD[(i - posted) % OLD.length];
            const fresh = index === posted - 1 && posted > 0;
            const pop = fresh ? spr(f, b(posted), { damping: 13, stiffness: 240 }) : 1;
            return (
              <div key={i} style={{ position: "relative", aspectRatio: "1", overflow: "hidden", background: UI.sunken }}>
                <Img src={asset(`ads/${id}.jpg`)} style={{ width: "100%", height: "100%", objectFit: "cover", opacity: index >= 0 ? 1 : 0.45, transform: `scale(${mix(1.4, 1, Math.min(1, pop))})` }} />
                {fresh && <div style={{ position: "absolute", inset: 0, boxShadow: `inset 0 0 0 ${4 * (1 - prog(f, b(posted), 14))}px ${LIGHT.accent}` }} />}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

export function Intro() {
  const f = useCurrentFrame();
  const pull = prog(f, b(11), 22, OUT);
  const who = prog(f, b(17), 12, OUT);
  const collapse = prog(f, b(21), 10, IN);
  const dot = prog(f, b(22) - 2, 8);
  const pulse = interpolate(f, [b(23), b(24) - 2], [1, 1.6], CLAMP);

  return (
    <AbsoluteFill style={{ fontFamily: FONT }}>
      {/* Everything but the dot collapses into the centre */}
      <AbsoluteFill style={{ transform: `scale(${mix(1, 0.05, collapse * collapse)})`, opacity: 1 - collapse, filter: collapse > 0.02 ? `blur(${collapse * 14}px)` : undefined }}>
      {/* Part one: one feed filling itself */}
      <div style={{ position: "absolute", left: 960 - 200, top: 540 - 410, transform: `translateX(${mix(0, 0, pull)}px) scale(${mix(1, 0.4, pull)})`, opacity: 1 - pull, transformOrigin: "50% 50%" }}>
        <Feed f={f} />
      </div>

      {WORDS.map((w, i) => {
        const t = spr(f, b(w.at) - 1, { damping: 14, stiffness: 300, mass: 0.7 });
        return (
          <div key={w.text} style={{ position: "absolute", right: 960 + 260, top: 300 + i * 150, fontSize: 112, fontWeight: 800, letterSpacing: "-0.05em", whiteSpace: "nowrap", color: w.accent ? LIGHT.accent : LIGHT.ink, opacity: Math.min(1, t * 2) * (1 - pull), transform: `translateX(${mix(-60, 0, t)}px) scale(${mix(1.25, 1, t)})`, transformOrigin: "100% 50%" }}>
            {w.text}
          </div>
        );
      })}

      {TOASTS.map((t, i) => {
        const s = spr(f, b(t.at), { damping: 16, stiffness: 200 });
        return (
          <div key={t.brand} style={{ position: "absolute", left: 960 + 250, top: 330 + i * 130, display: "flex", alignItems: "center", gap: 14, padding: "14px 20px 14px 14px", borderRadius: 18, background: UI.surface, boxShadow: LIGHT.lift, color: UI.ink, opacity: Math.min(1, s * 2) * (1 - pull), transform: `translateX(${mix(60, 0, s)}px)` }}>
            <BrandTile brand={t.brand} size={48} />
            <div style={{ display: "flex", flexDirection: "column", gap: 3 }}>
              <span style={{ fontSize: 19, fontWeight: 800 }}>Posted to {BRANDS[t.brand].label}</span>
              <span style={{ fontSize: 15, color: UI.muted }}>{t.when}</span>
            </div>
            <span style={{ marginLeft: 8, width: 30, height: 30, borderRadius: 99, background: UI.successSoft, color: UI.success, display: "grid", placeItems: "center" }}>
              <Check size={18} strokeWidth={3} />
            </span>
          </div>
        );
      })}

      {/* Part two: six phones, every platform at once */}
      {pull > 0 &&
        PHONES.map((p, i) => {
          const t = spr(f, b(11) + i * 3, { damping: 15, stiffness: 150 });
          const x = 960 + (i - 2.5) * 290;
          const fade = 1 - who * 0.75;
          return (
            <div key={p.brand} style={{ position: "absolute", left: x - 125, top: 300, width: 250, opacity: Math.min(1, t * 2) * fade, transform: `translateY(${mix(500, 0, t) + (i % 2) * 30}px) rotate(${(i - 2.5) * 1.5}deg) scale(${mix(0.8, 1, t)})`, filter: who > 0.05 ? `blur(${who * 6}px)` : undefined }}>
              <div style={{ width: 250, height: 500, borderRadius: 40, background: "#0b0c10", padding: 8, boxShadow: "0 40px 80px rgba(21,23,28,0.25)" }}>
                <div style={{ position: "relative", width: 234, height: 484, borderRadius: 32, overflow: "hidden", background: "#000" }}>
                  {p.video ? (
                    <Sequence from={b(11)} layout="none">
                      <Video src={asset(p.media)} muted objectFit="cover" style={{ width: 234, height: 484 }} />
                    </Sequence>
                  ) : (
                    <Img src={asset(p.media)} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                  )}
                </div>
              </div>
              <div style={{ position: "absolute", left: 125 - 34, top: -34 }}>
                <BrandTile brand={p.brand} size={68} style={{ boxShadow: "0 12px 26px rgba(21,23,28,0.25)" }} />
              </div>
            </div>
          );
        })}
      <div style={{ position: "absolute", left: 0, right: 0, top: 120, display: "flex", justifyContent: "center", gap: 22, fontSize: 84, fontWeight: 800, letterSpacing: "-0.045em", opacity: prog(f, b(13), 10) * (1 - who) }}>
        <span style={{ color: LIGHT.ink }}>Every week.</span>
        <span style={{ color: LIGHT.accent, opacity: prog(f, b(15), 8) }}>Automatically.</span>
      </div>

      {/* The question */}
      {who > 0 && (
        <div style={{ position: "absolute", left: 0, right: 0, top: 420, display: "flex", justifyContent: "center", gap: 30, fontSize: 150, fontWeight: 800, letterSpacing: "-0.055em", opacity: who, transform: `scale(${mix(1.12, 1, who)})`, textShadow: "0 8px 40px rgba(245,246,248,1)" }}>
          <span style={{ color: LIGHT.ink }}>Who made</span>
          <span style={{ color: LIGHT.accent }}>all this?</span>
        </div>
      )}

      </AbsoluteFill>

      {/* The coral dot the logo grows from */}
      {dot > 0 && (
        <AbsoluteFill style={{ alignItems: "center", justifyContent: "center" }}>
          <div style={{ width: 30, height: 30, borderRadius: 999, background: MARK.accent, opacity: 1, boxShadow: `0 0 ${40 * pulse}px ${12 * pulse}px rgba(255,122,89,0.5)`, transform: `scale(${dot * pulse})` }} />
        </AbsoluteFill>
      )}

      {FEED.map((_, i) => (
        <Sfx key={i} at={b(i + 1)} name="tick" volume={0.5} />
      ))}
      {WORDS.map((w, i) => (
        <Sfx key={w.text} at={b(w.at) - 1} name={["k-drop_002", "pop", "k-drop_003"][i]} volume={0.7} />
      ))}
      <Sfx at={b(11) - 2} name="whoosh" volume={0.7} />
      <Sfx at={b(17) - 1} name="subdrop" volume={0.6} />
      <Sfx at={b(24) - 99} name="riser" volume={0.6} />
    </AbsoluteFill>
  );
}
