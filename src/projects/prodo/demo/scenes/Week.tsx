// 22.2–29.1 s. "Then every week, it plans your posts, makes real ads and videos, and posts them for you."
// Comet's real week on the This week board: slots drop in on "plans", the real ads appear on "ads", the real
// videos on "videos", then on "posts them for you" the six platforms light up underneath.
import { AbsoluteFill, Img, interpolate, Sequence, useCurrentFrame } from "remotion";
import { Video } from "@remotion/media";
import { Check, Sparkles, Zap } from "lucide-react";
import { FONT, LIGHT, OUT, SHADOW, UI } from "../../theme";
import { CLAMP, mix, prog, spr, Stage } from "../../../../engine/motion";
import { Sfx, useScene } from "../../../../engine/film";
import { AppWindow, Badge, IconTile, PlatformTile, Skeleton, Status, type Platform } from "../../ui/kit";
import { BRAND_ORDER, BRANDS, BrandTile } from "../../ui/brands";
import { asset } from "../../asset";

type Slot = { day: string; date: number; time: string; media: string; video?: boolean; hook: string; platforms: Platform[] };
// Comet's real posts and hooks, made by Prodo
const SLOTS: Slot[] = [
  { day: "MON", date: 7, time: "6:30 PM", media: "demo/comet-ad-4f6eb9.jpg", hook: "Let brown lead.", platforms: ["instagram", "facebook"] },
  { day: "TUE", date: 8, time: "7:00 PM", media: "demo/ffa38c.mp4", video: true, hook: "White Denim. Lights on.", platforms: ["instagram", "tiktok"] },
  { day: "WED", date: 9, time: "12:30 PM", media: "demo/comet-ad-34d368.jpg", hook: "Blend in? Hard pass.", platforms: ["instagram", "facebook"] },
  { day: "THU", date: 10, time: "7:30 PM", media: "demo/aa40e4.mp4", video: true, hook: "Same jeans. Different energy.", platforms: ["instagram", "tiktok"] },
  { day: "FRI", date: 11, time: "6:00 PM", media: "demo/comet-ad-c9dfea.jpg", hook: "Just add FROSTBITE.", platforms: ["instagram", "facebook"] },
  { day: "SAT", date: 12, time: "11:00 AM", media: "demo/4d5fe0.mp4", video: true, hook: "Change the outfit. Keep the colour.", platforms: ["instagram", "tiktok"] },
  { day: "SUN", date: 13, time: "10:00 AM", media: "demo/comet-ad-36c19f.jpg", hook: "BLIZZARD. Unmatched traction.", platforms: ["instagram", "facebook"] },
];
const W = 1640;
const H = 600;
const COL = 210;
const GAP = 14;
const LEFT = (W - (7 * COL + 6 * GAP)) / 2;
const THUMB = Math.round((COL * 5) / 4);

export function Week() {
  const f = useCurrentFrame();
  const S = useScene("week");
  const plansAt = S.word(4);
  const makesAt = S.word(7);
  const adsAt = S.word(9);
  const videosAt = S.word(11);
  const postsAt = S.word(13);
  const rise = prog(f, 0, 22, OUT);
  const lift = prog(f, postsAt - 6, 16, OUT);
  const leave = prog(f, S.frames - 9, 9);
  const revealAt = (s: Slot, i: number) => (s.video ? videosAt + Math.floor(i / 2) * 3 : adsAt + Math.floor(i / 2) * 3);
  const ready = SLOTS.filter((s, i) => f >= revealAt(s, i) + 8).length;

  return (
    <AbsoluteFill style={{ fontFamily: FONT, opacity: 1 - leave }}>
      <Stage rx={mix(mix(20, 6, rise), 3, lift)} y={mix(mix(220, 20, rise), -130, lift)} scale={mix(mix(0.88, 0.96, rise), 0.82, lift)}>
        <div style={{ position: "absolute", left: (1920 - W) / 2, top: (1080 - H) / 2 }}>
          <AppWindow width={W} height={H} shadow={LIGHT.lift} title={<span style={{ display: "flex", alignItems: "center", gap: 10, fontSize: 15, fontWeight: 700, color: UI.inkSoft }}><span style={{ width: 26, height: 26, borderRadius: 99, background: "#000", color: "#fff", display: "grid", placeItems: "center", fontSize: 12, fontWeight: 800 }}>C</span>Comet</span>}>
            <div style={{ position: "absolute", left: LEFT, right: LEFT, top: 20, display: "flex", alignItems: "center", gap: 14 }}>
              <span style={{ fontSize: 32, fontWeight: 800, letterSpacing: "-0.03em" }}>This week</span>
              <span style={{ padding: "6px 12px", borderRadius: 10, border: `1px solid ${UI.line}`, background: UI.surface, fontSize: 15, fontWeight: 700, color: UI.inkSoft }}>Dec 7 – 13</span>
              <div style={{ flex: 1 }} />
              <span style={{ display: "flex", alignItems: "center", gap: 10, fontSize: 15, fontWeight: 700, color: UI.muted }}>
                <IconTile icon={Sparkles} size={30} /> {ready === 7 ? "Your week is ready" : "Making your posts"} · {ready} of 7
              </span>
              <Badge tone="success" icon={Zap} size={14}>Full autopilot</Badge>
            </div>
            {SLOTS.map((s, i) => {
              const drop = spr(f, plansAt + i * 3, { damping: 15, stiffness: 170, mass: 0.8 });
              const rAt = revealAt(s, i);
              const rev = prog(f, rAt, 12, OUT);
              const state = f < makesAt + i * 2 ? "planned" : f < rAt + 8 ? "producing" : f >= postsAt + 10 + i * 4 ? "scheduled" : "ready";
              return (
                <div key={s.day} style={{ position: "absolute", left: LEFT + i * (COL + GAP), top: 82, width: COL }}>
                  <span style={{ display: "block", fontSize: 13, fontWeight: 800, letterSpacing: "0.08em", color: UI.faint, marginBottom: 8 }}>
                    {s.day} <span style={{ color: UI.ink }}>{s.date}</span>
                  </span>
                  <div style={{ background: UI.surface, border: `1px solid ${UI.line}`, borderRadius: 16, overflow: "hidden", boxShadow: SHADOW.soft, opacity: Math.min(1, drop * 2), transform: `translateY(${mix(-60, 0, drop)}px)` }}>
                    <div style={{ position: "relative", width: COL, height: THUMB, background: UI.sunken, overflow: "hidden" }}>
                      <Skeleton shine={f / 30 + i * 0.15} style={{ position: "absolute", inset: 0, borderRadius: 0 }} />
                      {rev > 0 && (
                        <div style={{ position: "absolute", inset: 0, opacity: rev, transform: `scale(${mix(1.14, 1, rev)})`, filter: rev < 0.98 ? `blur(${(1 - rev) * 16}px)` : undefined }}>
                          {s.video ? (
                            <Sequence from={rAt} layout="none">
                              <Video src={asset(s.media)} muted objectFit="cover" style={{ width: COL, height: THUMB }} />
                            </Sequence>
                          ) : (
                            <Img src={asset(s.media)} style={{ width: COL, height: THUMB, objectFit: "cover" }} />
                          )}
                        </div>
                      )}
                      <span style={{ position: "absolute", left: 8, top: 8 }}>
                        <Badge tone="dark" size={11}>{s.video ? "Video" : "Image"}</Badge>
                      </span>
                      <span style={{ position: "absolute", left: 8, bottom: 8, display: "flex", gap: 4 }}>
                        {s.platforms.map((p) => (
                          <PlatformTile key={p} platform={p} size={22} />
                        ))}
                      </span>
                    </div>
                    <div style={{ padding: 11, display: "flex", flexDirection: "column", gap: 7, height: 90 }}>
                      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                        <span style={{ fontSize: 13, fontWeight: 800 }}>{s.time}</span>
                        <Status state={state} spin={f * 12} size={11} />
                      </div>
                      <span style={{ fontSize: 14, fontWeight: 650, lineHeight: 1.3, opacity: prog(f, plansAt + 6 + i * 3, 8) }}>{s.hook}</span>
                    </div>
                  </div>
                </div>
              );
            })}
          </AppWindow>
        </div>
      </Stage>

      {/* "and posts them for you": every platform, posted */}
      <div style={{ position: "absolute", left: 0, right: 0, top: 790, display: "flex", justifyContent: "center", gap: 46 }}>
        {BRAND_ORDER.map((b, i) => {
          const at = postsAt + 4 + i * 4;
          const t = spr(f, at, { damping: 11, stiffness: 200, mass: 0.8 });
          return (
            <div key={b} style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 10, opacity: Math.min(1, t * 3), transform: `translateY(${mix(60, 0, t)}px) scale(${mix(0.5, 1, Math.min(1.06, t))})` }}>
              <BrandTile brand={b} size={104} style={{ boxShadow: "0 20px 40px rgba(21,23,28,0.18)" }} />
              <span style={{ fontSize: 19, fontWeight: 800, color: LIGHT.ink }}>{BRANDS[b].label}</span>
              <span style={{ display: "flex", alignItems: "center", gap: 4, fontSize: 15, fontWeight: 800, color: UI.success, opacity: prog(f, at + 8, 6) }}>
                <Check size={16} strokeWidth={3} /> Posted
              </span>
            </div>
          );
        })}
      </div>

      <Sfx at={0} name="k-maximize_008" volume={0.5} />
      <Sfx at={plansAt} name="k-drop_002" volume={0.5} />
      <Sfx at={plansAt + 9} name="pop" volume={0.45} />
      <Sfx at={adsAt} name="shutter-modern" volume={0.6} />
      <Sfx at={videosAt} name="shutter-modern" volume={0.5} />
      <Sfx at={postsAt - 6} name="swoosh" volume={0.5} />
      {BRAND_ORDER.map((_, i) => (
        <Sfx key={i} at={postsAt + 4 + i * 4} name={i % 2 ? "k-pluck_001" : "pop"} volume={0.45} />
      ))}
      <Sfx at={postsAt + 34} name="chime" volume={0.5} />
    </AbsoluteFill>
  );
}
