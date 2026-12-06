// Version 2. "Every week, on your day and time, they plan your posts, create the images and videos,"
// Settings → Automation (Plan my week automatically, the day and time, Full autopilot) folds into a summary,
// and the This week board fills: slots drop in on "plan", Royal Gypsy's real images appear on "images" and
// its real videos on "videos".
import { AbsoluteFill, Img, interpolate, Sequence, useCurrentFrame } from "remotion";
import { Video } from "@remotion/media";
import { CalendarClock, ChevronDown, Clock, Sparkles, Zap } from "lucide-react";
import { FONT, LIGHT, OUT, SHADOW, UI } from "../../theme";
import { both, CLAMP, css, enter, exit, mix, prog, spr, Stage } from "../../../../engine/motion";
import { Sfx, useScene } from "../../../../engine/film";
import { AppWindow, Badge, IconTile, PlatformTile, Skeleton, Status, type Platform } from "../../ui/kit";
import { asset } from "../../asset";

type Slot = { day: string; date: number; time: string; format: "Image" | "Video"; platforms: Platform[]; media: string; hook: string };
const SLOTS: Slot[] = [
  { day: "MON", date: 7, time: "6:30 PM", format: "Image", platforms: ["instagram", "facebook"], media: "ads/083.jpg", hook: "Holly. Your summer, with a little drama." },
  { day: "TUE", date: 8, time: "7:00 PM", format: "Video", platforms: ["instagram", "tiktok"], media: "videos/064.mp4", hook: "One kimono. Both of you." },
  { day: "WED", date: 9, time: "6:00 PM", format: "Image", platforms: ["instagram", "facebook"], media: "ads/076.jpg", hook: "Drama, for your next celebration." },
  { day: "THU", date: 10, time: "7:30 PM", format: "Video", platforms: ["instagram", "tiktok"], media: "videos/056.mp4", hook: "Evening plans. Relaxed dressing." },
  { day: "FRI", date: 11, time: "12:00 PM", format: "Image", platforms: ["instagram", "facebook"], media: "ads/091.jpg", hook: "His beach layer. Yours, too." },
  { day: "SAT", date: 12, time: "11:00 AM", format: "Video", platforms: ["instagram", "tiktok"], media: "videos/059.mp4", hook: "Your kaftan. A little golden drama." },
  { day: "SUN", date: 13, time: "10:00 AM", format: "Image", platforms: ["instagram", "facebook"], media: "ads/077.jpg", hook: "Beach days. Golden nights." },
];
const W = 1640;
const H = 700;
const COL = 210;
const GAP = 14;
const LEFT = (W - (7 * COL + 6 * GAP)) / 2;
const THUMB = Math.round((COL * 5) / 4);

function Switch({ on }: { on: number }) {
  return (
    <span style={{ position: "relative", width: 64, height: 36, borderRadius: 99, background: on > 0.5 ? UI.success : UI.lineStrong, flexShrink: 0 }}>
      <span style={{ position: "absolute", top: 4, left: mix(4, 32, on), width: 28, height: 28, borderRadius: 99, background: "#fff", boxShadow: "0 2px 6px rgba(0,0,0,0.2)" }} />
    </span>
  );
}

export function Week() {
  const f = useCurrentFrame();
  const S = useScene("week");
  const everyAt = S.word(0, "plan");
  const dayAt = S.word(4, "plan");
  const timeAt = S.word(6, "plan");
  const planAt = S.word(8, "plan");
  const createAt = S.word(0, "create");
  const imagesAt = S.word(2, "create");
  const videosAt = S.word(4, "create");

  // Part one: the settings card; it folds into a pill as the board arrives
  const fold = prog(f, planAt - 12, 16, OUT);
  const settings = enter(f, 0, { y: 60, dur: 14 });
  const toggleOn = prog(f, everyAt + 2, 6);
  const autoOn = prog(f, timeAt + 8, 6);
  const ring = (at: number) => interpolate(f, [at, at + 4, at + 18], [0, 1, 0.35], CLAMP);

  // Part two: the board
  const rise = prog(f, planAt - 10, 24, OUT);
  const leave = exit(f, S.frames, { dur: 10, y: -30 });
  const isImage = (s: Slot) => s.format === "Image";
  const revealAt = (s: Slot, i: number) => (isImage(s) ? imagesAt + Math.floor(i / 2) * 3 : videosAt + Math.floor(i / 2) * 3);
  const ready = SLOTS.filter((s, i) => f >= revealAt(s, i) + 8).length;

  return (
    <AbsoluteFill style={{ fontFamily: FONT, opacity: leave.opacity }}>
      {/* Settings → Automation */}
      {fold < 1 && (
        <div style={{ position: "absolute", left: 960 - 470, top: 540 - 250, width: 940, padding: 34, borderRadius: 24, background: UI.surface, boxShadow: LIGHT.lift, color: UI.ink, display: "flex", flexDirection: "column", gap: 24, ...css(settings), opacity: settings.opacity * (1 - fold), transform: `translate(${-fold * 520}px, ${-fold * 400 + settings.y}px) scale(${mix(1, 0.3, fold)})` }}>
          <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
            <IconTile icon={Zap} size={50} />
            <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
              <span style={{ fontSize: 30, fontWeight: 800, letterSpacing: "-0.03em" }}>Automation</span>
              <span style={{ fontSize: 17, color: UI.muted }}>Prodo runs your social media for you</span>
            </div>
          </div>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "18px 20px", borderRadius: 16, background: UI.sunken }}>
            <span style={{ fontSize: 22, fontWeight: 750 }}>Plan my week automatically</span>
            <Switch on={toggleOn} />
          </div>
          <div style={{ display: "flex", gap: 18 }}>
            {[
              { label: "Day", value: "Monday", icon: CalendarClock, at: dayAt },
              { label: "Time", value: "9:00 AM", icon: Clock, at: timeAt },
            ].map((d) => (
              <div key={d.label} style={{ flex: 1, display: "flex", flexDirection: "column", gap: 8 }}>
                <span style={{ fontSize: 16, fontWeight: 700, color: UI.muted }}>{d.label}</span>
                <span style={{ display: "flex", alignItems: "center", gap: 12, height: 58, padding: "0 18px", borderRadius: 12, border: `1.5px solid ${ring(d.at) > 0.5 ? LIGHT.accent : UI.lineStrong}`, boxShadow: `0 0 0 ${5 * ring(d.at)}px rgba(47,69,197,0.16)`, fontSize: 22, fontWeight: 700 }}>
                  <d.icon size={22} color={LIGHT.accent} />
                  {d.value}
                  <span style={{ flex: 1 }} />
                  <ChevronDown size={20} color={UI.faint} />
                </span>
              </div>
            ))}
          </div>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "18px 20px", borderRadius: 16, border: `2px solid ${autoOn > 0.5 ? LIGHT.accent : UI.line}`, background: autoOn > 0.5 ? LIGHT.accentSoft : UI.surface }}>
            <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
              <span style={{ fontSize: 22, fontWeight: 800 }}>Full autopilot</span>
              <span style={{ fontSize: 16, color: UI.muted }}>Prodo plans, makes and posts by itself</span>
            </div>
            <Switch on={autoOn} />
          </div>
        </div>
      )}

      {/* The board */}
      <Stage rx={mix(22, 6, rise)} ry={interpolate(f, [planAt, S.frames], [-3, 3], CLAMP)} y={mix(260, 40, rise)} scale={mix(0.86, 0.95, rise) * interpolate(f, [planAt, S.frames], [1, 1.03], CLAMP)}>
        <div style={{ position: "absolute", left: (1920 - W) / 2, top: (1080 - H) / 2, opacity: Math.min(1, rise * 2) }}>
          <AppWindow width={W} height={H} shadow={LIGHT.lift} title={<span style={{ display: "flex", alignItems: "center", gap: 10, fontSize: 15, fontWeight: 700, color: UI.inkSoft }}><span style={{ width: 26, height: 26, borderRadius: 99, background: "#81a2d0", color: "#fff", display: "grid", placeItems: "center", fontSize: 12, fontWeight: 800 }}>RG</span>Royal Gypsy</span>}>
            <div style={{ position: "absolute", left: LEFT, right: LEFT, top: 22, display: "flex", alignItems: "center", gap: 16 }}>
              <span style={{ fontSize: 34, fontWeight: 800, letterSpacing: "-0.03em" }}>This week</span>
              <span style={{ padding: "7px 12px", borderRadius: 10, border: `1px solid ${UI.line}`, background: UI.surface, fontSize: 15, fontWeight: 700, color: UI.inkSoft }}>Dec 7 – 13</span>
              <div style={{ flex: 1 }} />
              <Badge tone="success" icon={Zap} size={14}>Full autopilot</Badge>
            </div>
            <div style={{ position: "absolute", left: LEFT, right: LEFT, top: 88, height: 74, display: "flex", alignItems: "center", gap: 14, padding: "0 18px", background: UI.surface, border: `1px solid ${UI.line}`, borderRadius: 16 }}>
              <IconTile icon={Sparkles} size={44} />
              <div style={{ display: "flex", flexDirection: "column", gap: 3 }}>
                <span style={{ fontSize: 18, fontWeight: 700 }}>{ready === 7 ? "Your week is ready" : "Prodo is making your posts"}</span>
                <span style={{ fontSize: 14, color: UI.muted }}>Planned Monday at 9:00 AM · 7 posts</span>
              </div>
              <div style={{ flex: 1 }} />
              <div style={{ width: 300, height: 10, borderRadius: 99, background: UI.sunken, overflow: "hidden" }}>
                <div style={{ width: `${(ready / 7) * 100}%`, height: "100%", background: ready === 7 ? UI.success : UI.primary, borderRadius: 99 }} />
              </div>
              <span style={{ fontSize: 15, fontWeight: 700, color: UI.muted, width: 92, textAlign: "right", fontVariantNumeric: "tabular-nums" }}>{ready} of 7 ready</span>
            </div>
            {SLOTS.map((s, i) => {
              const drop = spr(f, planAt + i * 3, { damping: 15, stiffness: 170, mass: 0.8 });
              const rAt = revealAt(s, i);
              const rev = prog(f, rAt, 12, OUT);
              const state = f < createAt + i * 2 ? "planned" : f < rAt + 8 ? "producing" : "ready";
              return (
                <div key={s.day} style={{ position: "absolute", left: LEFT + i * (COL + GAP), top: 190, width: COL }}>
                  <span style={{ display: "block", fontSize: 13, fontWeight: 800, letterSpacing: "0.08em", color: UI.faint, marginBottom: 10 }}>
                    {s.day} <span style={{ color: UI.ink }}>{s.date}</span>
                  </span>
                  <div style={{ background: UI.surface, border: `1px solid ${UI.line}`, borderRadius: 16, overflow: "hidden", boxShadow: SHADOW.soft, opacity: Math.min(1, drop * 2), transform: `translateY(${mix(-60, 0, drop)}px)` }}>
                    <div style={{ position: "relative", width: COL, height: THUMB, background: UI.sunken, overflow: "hidden" }}>
                      <Skeleton shine={f / 30 + i * 0.15} style={{ position: "absolute", inset: 0, borderRadius: 0 }} />
                      {rev > 0 && (
                        <div style={{ position: "absolute", inset: 0, opacity: rev, transform: `scale(${mix(1.14, 1, rev)})`, filter: rev < 0.98 ? `blur(${(1 - rev) * 16}px)` : undefined }}>
                          {s.format === "Video" ? (
                            <Sequence from={rAt} layout="none">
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
                    <div style={{ padding: 11, display: "flex", flexDirection: "column", gap: 7, height: 96 }}>
                      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                        <span style={{ fontSize: 13, fontWeight: 800, fontVariantNumeric: "tabular-nums" }}>{s.time}</span>
                        <Status state={state} spin={f * 12} size={11} />
                      </div>
                      <span style={{ fontSize: 14, fontWeight: 650, lineHeight: 1.3, color: UI.ink, opacity: prog(f, planAt + 4 + i * 3, 8) }}>{s.hook}</span>
                    </div>
                  </div>
                </div>
              );
            })}
          </AppWindow>
        </div>
      </Stage>

      {/* The settings, folded into a summary */}
      <div style={{ position: "absolute", left: 140, top: 52, display: "flex", alignItems: "center", gap: 10, padding: "12px 20px", borderRadius: 99, background: UI.surface, boxShadow: LIGHT.liftSoft, fontSize: 19, fontWeight: 750, color: UI.ink, opacity: prog(f, planAt - 2, 10), transform: `translateY(${mix(-16, 0, prog(f, planAt - 2, 10))}px)` }}>
        <Zap size={20} color={UI.success} fill={UI.success} /> Every Monday · 9:00 AM · Full autopilot
      </div>

      <Sfx at={everyAt + 2} name="k-toggle_002" volume={0.45} />
      <Sfx at={dayAt} name="tick" volume={0.3} />
      <Sfx at={timeAt} name="tick" volume={0.3} />
      <Sfx at={timeAt + 8} name="k-toggle_002" volume={0.45} />
      <Sfx at={planAt - 12} name="swoosh" volume={0.35} />
      <Sfx at={planAt} name="k-drop_002" volume={0.35} />
      <Sfx at={planAt + 9} name="pop" volume={0.3} />
      <Sfx at={imagesAt} name="shutter-modern" volume={0.4} />
      <Sfx at={videosAt} name="shutter-modern" volume={0.35} />
      <Sfx at={videosAt + 18} name="k-confirmation_002" volume={0.35} />
    </AbsoluteFill>
  );
}
