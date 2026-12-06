// 32.7–39.5 s. "They plan your week, write the hooks, and create scroll-stopping ads and videos with your real
// products." The This week board (modules/week) fills with Royal Gypsy's real week: slots drop in, the real
// hooks type in, the real ads and videos appear, then the camera pushes into Wings of Avalon beside the
// product photo it was made from.
import { AbsoluteFill, Img, interpolate, Sequence, useCurrentFrame } from "remotion";
import { Video } from "@remotion/media";
import { ArrowRight, ChevronLeft, ChevronRight, Sparkles } from "lucide-react";
import { DARK, FONT, IN, OUT, SHADOW, UI } from "../theme";
import { CLAMP, mix, prog, spr, Stage, typed } from "../../../engine/motion";
import { Sfx, useScene } from "../../../engine/film";
import { AppWindow, Badge, Button, IconTile, PlatformTile, Skeleton, Status, type Platform } from "../ui/kit";
import { asset } from "../asset";

type Slot = { day: string; date: number; time: string; format: "Image" | "Video"; platforms: Platform[]; media: string; hook: string; meta: string };

// Royal Gypsy's real ads, videos and hooks
const SLOTS: Slot[] = [
  { day: "MON", date: 7, time: "6:30 PM", format: "Image", platforms: ["instagram", "facebook"], media: "ads/083.jpg", hook: "Holly. Your summer, with a little drama.", meta: "One piece, more possibilities · Holly" },
  { day: "TUE", date: 8, time: "7:00 PM", format: "Video", platforms: ["instagram", "tiktok"], media: "videos/064.mp4", hook: "One kimono. Both of you.", meta: "Find your piece · Muslin Royal Kimono" },
  { day: "WED", date: 9, time: "6:00 PM", format: "Image", platforms: ["instagram", "facebook"], media: "ads/076.jpg", hook: "Drama, for your next celebration.", meta: "Wear the symbol · Wings of Avalon" },
  { day: "THU", date: 10, time: "7:30 PM", format: "Video", platforms: ["instagram", "tiktok"], media: "videos/056.mp4", hook: "Evening plans. Relaxed dressing.", meta: "One piece, more possibilities · Holly" },
  { day: "FRI", date: 11, time: "12:00 PM", format: "Image", platforms: ["instagram", "facebook"], media: "ads/091.jpg", hook: "His beach layer. Yours, too.", meta: "Find your piece · Muslin Royal Kimono" },
  { day: "SAT", date: 12, time: "11:00 AM", format: "Video", platforms: ["instagram", "tiktok"], media: "videos/059.mp4", hook: "Your kaftan. A little golden drama.", meta: "Wear the symbol · Avalon Knot of Love" },
  { day: "SUN", date: 13, time: "10:00 AM", format: "Image", platforms: ["instagram", "facebook"], media: "ads/077.jpg", hook: "Beach days. Golden nights.", meta: "The Royal Gypsy world" },
];

const W = 1640;
const H = 700;
const COL = 210;
const GAP = 14;
const LEFT = (W - (7 * COL + 6 * GAP)) / 2;
const THUMB = Math.round((COL * 5) / 4);
const BOARD_TOP = 190;
/** The Wednesday card's picture centre on screen, where the camera pushes in */
const FOCUS = { x: (1920 - W) / 2 + LEFT + 2 * (COL + GAP) + COL / 2, y: (1080 - H) / 2 + 52 + BOARD_TOP + 30 + THUMB / 2 };

export function Create() {
  const f = useCurrentFrame();
  const S = useScene("create");
  const planAt = S.word(1);
  const writeAt = S.word(4);
  const createAt = S.word(8);
  const scrollAt = S.word(9);
  const realAt = S.word(15);

  const rise = prog(f, 0, 26, OUT);
  // Push into Wednesday's ad for "your real products"
  const zoom = prog(f, realAt - 16, 22, (t) => OUT(t));
  const z = mix(1, 2.05, zoom);
  const leave = prog(f, S.frames - 10, 10, IN);
  // The stage scales around the frame centre, so moving the focus there means shifting by its distance times the scale
  const scale = mix(0.88, 0.97, rise) * z * (1 + leave * 0.2);

  const revealAt = (i: number) => scrollAt + i * 4;
  const ready = SLOTS.filter((_, i) => f >= revealAt(i) + 8).length;

  return (
    <AbsoluteFill style={{ fontFamily: FONT, opacity: 1 - leave }}>
      <Stage
        rx={mix(mix(24, 7, rise), 2, zoom)}
        ry={interpolate(f, [0, realAt - 16], [-4, 3], CLAMP) * (1 - zoom)}
        y={mix(240, 0, rise) - (FOCUS.y - 540) * scale * zoom}
        x={-(FOCUS.x - 960) * scale * zoom}
        scale={scale}
      >
        <div style={{ position: "absolute", left: (1920 - W) / 2, top: (1080 - H) / 2 }}>
          <AppWindow
            width={W}
            height={H}
            title={
              <span style={{ display: "flex", alignItems: "center", gap: 10, fontSize: 15, fontWeight: 700, color: UI.inkSoft }}>
                <span style={{ width: 26, height: 26, borderRadius: 99, background: "#81a2d0", color: "#fff", display: "grid", placeItems: "center", fontSize: 12, fontWeight: 800 }}>RG</span>
                Royal Gypsy
              </span>
            }
          >
            {/* Header */}
            <div style={{ position: "absolute", left: LEFT, right: LEFT, top: 22, display: "flex", alignItems: "center", gap: 16, opacity: mix(1, 0.15, zoom) }}>
              <span style={{ fontSize: 34, fontWeight: 800, letterSpacing: "-0.03em" }}>This week</span>
              <span style={{ display: "flex", alignItems: "center", gap: 8, padding: "7px 12px", borderRadius: 10, border: `1px solid ${UI.line}`, background: UI.surface, fontSize: 15, fontWeight: 700, color: UI.inkSoft }}>
                <ChevronLeft size={16} /> Dec 7 – 13 <ChevronRight size={16} />
              </span>
              <div style={{ flex: 1 }} />
              <Button icon={Sparkles} style={{ fontSize: 15 }}>
                Create an ad
              </Button>
            </div>
            {/* Plan banner: progress while the agents work */}
            <div style={{ position: "absolute", left: LEFT, right: LEFT, top: 88, height: 74, opacity: mix(1, 0.15, zoom), display: "flex", alignItems: "center", gap: 14, padding: "0 18px", background: UI.surface, border: `1px solid ${UI.line}`, borderRadius: 16 }}>
              <IconTile icon={Sparkles} size={44} />
              <div style={{ display: "flex", flexDirection: "column", gap: 3 }}>
                <span style={{ fontSize: 18, fontWeight: 700 }}>{ready === 7 ? "Your week is ready for you" : "Prodo is making your posts"}</span>
                <span style={{ fontSize: 14, color: UI.muted }}>7 posts · Instagram, Facebook and TikTok</span>
              </div>
              <div style={{ flex: 1 }} />
              <div style={{ width: 300, height: 10, borderRadius: 99, background: UI.sunken, overflow: "hidden" }}>
                <div style={{ width: `${(ready / 7) * 100}%`, height: "100%", background: ready === 7 ? UI.success : UI.primary, borderRadius: 99 }} />
              </div>
              <span style={{ fontSize: 15, fontWeight: 700, color: UI.muted, width: 92, textAlign: "right", fontVariantNumeric: "tabular-nums" }}>{ready} of 7 ready</span>
            </div>

            {/* The board */}
            {SLOTS.map((s, i) => {
              const left = LEFT + i * (COL + GAP);
              const drop = spr(f, planAt + i * 3, { damping: 15, stiffness: 170, mass: 0.8 });
              const hook = typed(s.hook, f, writeAt + i * 4, 0.6);
              const rev = prog(f, revealAt(i), 12, OUT);
              const state = f < createAt + i * 2 ? "planned" : f < revealAt(i) + 8 ? "producing" : "ready";
              const isVideo = s.format === "Video";
              return (
                <div key={s.day} style={{ position: "absolute", left, top: BOARD_TOP, width: COL, opacity: i === 2 ? 1 : mix(1, 0.3, zoom) }}>
                  <span style={{ display: "block", fontSize: 13, fontWeight: 800, letterSpacing: "0.08em", color: UI.faint, marginBottom: 10 }}>
                    {s.day} <span style={{ color: UI.ink }}>{s.date}</span>
                  </span>
                  <div style={{ background: UI.surface, border: `1px solid ${UI.line}`, borderRadius: 16, overflow: "hidden", boxShadow: SHADOW.soft, opacity: Math.min(1, drop * 2), transform: `translateY(${mix(-60, 0, drop)}px)` }}>
                    <div style={{ position: "relative", width: COL, height: THUMB, background: UI.sunken, overflow: "hidden" }}>
                      <Skeleton shine={f / 30 + i * 0.15} style={{ position: "absolute", inset: 0, borderRadius: 0 }} />
                      {rev > 0 && (
                        <div style={{ position: "absolute", inset: 0, opacity: rev, transform: `scale(${mix(1.14, 1, rev)})`, filter: rev < 0.98 ? `blur(${(1 - rev) * 16}px)` : undefined }}>
                          {isVideo ? (
                            <Sequence from={revealAt(i)} layout="none">
                              <Video src={asset(s.media)} muted objectFit="cover" style={{ width: COL, height: THUMB }} />
                            </Sequence>
                          ) : (
                            <Img src={asset(s.media)} style={{ width: COL, height: THUMB, objectFit: "cover" }} />
                          )}
                        </div>
                      )}
                      <span style={{ position: "absolute", left: 8, top: 8 }}>
                        <Badge tone="dark" size={11}>{s.format}</Badge>
                      </span>
                      <span style={{ position: "absolute", left: 8, bottom: 8, display: "flex", gap: 4 }}>
                        {s.platforms.map((p) => (
                          <PlatformTile key={p} platform={p} size={22} />
                        ))}
                      </span>
                    </div>
                    <div style={{ padding: 11, display: "flex", flexDirection: "column", gap: 7, height: 112 }}>
                      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                        <span style={{ fontSize: 13, fontWeight: 800, fontVariantNumeric: "tabular-nums" }}>{s.time}</span>
                        <Status state={state} spin={f * 12} size={11} />
                      </div>
                      <span style={{ fontSize: 14, fontWeight: 650, lineHeight: 1.3, minHeight: 36, color: UI.ink }}>
                        {hook || <span style={{ color: UI.faint }}>Planned post</span>}
                      </span>
                      <span style={{ fontSize: 11.5, color: UI.muted, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{s.meta}</span>
                    </div>
                  </div>
                </div>
              );
            })}
          </AppWindow>
        </div>
      </Stage>

      {/* The real product photo the ad was made from */}
      <ProductCard f={f} at={realAt - 2} />

      <Sfx at={0} name="k-maximize_008" volume={0.35} />
      <Sfx at={planAt} name="k-drop_002" volume={0.35} />
      <Sfx at={planAt + 9} name="pop" volume={0.3} />
      <Sfx at={planAt + 18} name="k-drop_003" volume={0.35} />
      {Array.from({ length: 10 }, (_, i) => (
        <Sfx key={i} at={writeAt + i * 3} name={`key-${(i % 6) + 1}`} volume={0.17} />
      ))}
      <Sfx at={createAt} name="k-toggle_002" volume={0.3} />
      <Sfx at={revealAt(0)} name="shutter-modern" volume={0.4} />
      {SLOTS.slice(1).map((_, i) => (
        <Sfx key={i} at={revealAt(i + 1)} name="tick" volume={0.18} />
      ))}
      <Sfx at={revealAt(6) + 8} name="k-confirmation_002" volume={0.35} />
      <Sfx at={realAt - 18} name="whoosh" volume={0.45} />
      <Sfx at={realAt - 2} name="pop" volume={0.4} />
      <Sfx at={S.frames - 11} name="swoosh" volume={0.35} />
    </AbsoluteFill>
  );
}

function ProductCard({ f, at }: { f: number; at: number }) {
  const t = spr(f, at, { damping: 16, stiffness: 150 });
  const line = prog(f, at + 6, 14);
  if (f < at) return null;
  return (
    <>
      {/* "Made into this ad" connector, from the photo to the ad */}
      <svg width={1920} height={1080} style={{ position: "absolute", inset: 0 }}>
        <path d="M 1238 560 C 1210 560, 1205 540, 1180 540" fill="none" stroke={DARK.accent} strokeWidth={3} strokeDasharray="120" strokeDashoffset={120 * (1 - line)} strokeLinecap="round" />
      </svg>
      <div style={{ position: "absolute", left: 1240, top: 290, width: 540, padding: 18, borderRadius: 20, background: UI.surface, boxShadow: SHADOW.float, display: "flex", flexDirection: "column", gap: 12, color: UI.ink, opacity: Math.min(1, t * 2), transform: `translateX(${mix(80, 0, t)}px) rotate(${mix(4, 1.5, t)}deg)` }}>
        <Img src={asset("ads/product-wings-of-avalon.jpg")} style={{ width: "100%", height: 340, objectFit: "cover", borderRadius: 12 }} />
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
            <span style={{ fontSize: 13, fontWeight: 800, letterSpacing: "0.08em", color: UI.faint }}>YOUR PRODUCT PHOTO</span>
            <span style={{ fontSize: 22, fontWeight: 800, letterSpacing: "-0.02em" }}>Wings of Avalon</span>
          </div>
          <span style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 15, fontWeight: 700, color: UI.primary, opacity: line }}>
            Made into this ad <ArrowRight size={16} style={{ transform: "rotate(180deg)" }} />
          </span>
        </div>
      </div>
    </>
  );
}
