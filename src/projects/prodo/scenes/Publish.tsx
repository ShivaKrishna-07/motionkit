// 52.4–57.3 s. "Approve with one tap, and Prodo posts everywhere you do." The slot detail (modules/week/slot):
// one tap on Approve, then the post flies to every connected account and is scheduled.
import { AbsoluteFill, Img, interpolate, useCurrentFrame } from "remotion";
import { Bell, CalendarClock, Check, RotateCcw } from "lucide-react";
import { FONT, GLIDE, IN, OUT, SHADOW, UI } from "../theme";
import { BlurX, CLAMP, css, enter, mix, prog, spr } from "../../../engine/motion";
import { Sfx, useScene } from "../../../engine/film";
import { Badge, Button, ClickRing, Cursor, IconTile, PlatformTile, PLATFORMS, Status, type Platform } from "../ui/kit";
import { asset } from "../asset";

const PANEL = { w: 1180, h: 640 };
const APPROVE = { x: 1071, y: 587 };
const ROWS: Platform[] = ["instagram", "facebook", "tiktok", "linkedin", "youtube"];
const ROW = { left: 1110, top: 232, gap: 128 };

export function Publish() {
  const f = useCurrentFrame();
  const S = useScene("publish");
  const tapAt = S.word(3) - 2;
  const prodoAt = S.word(4);
  const postsAt = S.word(6);
  const approved = f >= tapAt + 2;

  const arrive = prog(f, 0, 12, OUT);
  const step = prog(f, prodoAt, 18, OUT);
  const panelScale = mix(1, 0.72, step);
  const panelCx = mix(960, 560, step);
  const panelLeft = panelCx - (PANEL.w / 2) * panelScale;
  const panelTop = 540 - (PANEL.h / 2) * panelScale;
  const leave = prog(f, S.frames - 9, 9, IN);

  const m = prog(f, 3, 22, GLIDE);
  const cx = mix(1250, APPROVE.x + 8, m) + Math.sin(m * Math.PI) * 40;
  const cy = mix(820, APPROVE.y + 6, m);
  const press = interpolate(f, [tapAt, tapAt + 3, tapAt + 8], [0, 1, 0], CLAMP);

  // Where the ad sits on screen once the panel has stepped back: the flights start there
  const adCentre = { x: panelLeft + (24 + 230) * panelScale, y: panelTop + (32 + 287) * panelScale };
  const flightAt = (i: number) => postsAt + i * 4;
  const landAt = (i: number) => flightAt(i) + 15;

  return (
    <AbsoluteFill style={{ fontFamily: FONT, opacity: 1 - leave, transform: `translateY(${-60 * leave}px)` }}>
      <BlurX amount={(1 - arrive) * 90} style={{ transform: `translateX(${2300 * (1 - arrive) ** 2}px)` }}>
        {/* The slot detail */}
        <div style={{ position: "absolute", left: panelLeft, top: panelTop, width: PANEL.w, height: PANEL.h, transform: `scale(${panelScale})`, transformOrigin: "0 0", background: UI.surface, borderRadius: 22, boxShadow: SHADOW.float, color: UI.ink, overflow: "hidden" }}>
          <Img src={asset("ads/080.jpg")} style={{ position: "absolute", left: 24, top: 32, width: 460, height: 575, objectFit: "cover", borderRadius: 14 }} />
          <div style={{ position: "absolute", left: 520, top: 34, right: 28, display: "flex", flexDirection: "column", gap: 16 }}>
            <div style={{ display: "flex", gap: 8 }}>
              <Badge size={13}>Image · 4:5</Badge>
              <Status state={approved ? "approved" : "ready"} size={13} />
            </div>
            <span style={{ fontSize: 34, fontWeight: 800, letterSpacing: "-0.03em", lineHeight: 1.1 }}>No getaway? Make it a Holly day.</span>
            <div style={{ display: "flex", gap: 22, fontSize: 15, fontWeight: 700, color: UI.muted, borderBottom: `1px solid ${UI.line}` }}>
              {["Preview", "Why", "Brief", "Captions", "Quality"].map((t) => (
                <span key={t} style={{ paddingBottom: 10, color: t === "Captions" ? UI.primary : undefined, borderBottom: t === "Captions" ? `2.5px solid ${UI.primary}` : "2.5px solid transparent" }}>
                  {t}
                </span>
              ))}
            </div>
            <div style={{ background: UI.sunken, borderRadius: 14, padding: 16, display: "flex", flexDirection: "column", gap: 10 }}>
              <span style={{ display: "flex", alignItems: "center", gap: 10, fontSize: 15, fontWeight: 700 }}>
                <PlatformTile platform="instagram" size={26} /> Instagram
              </span>
              <span style={{ fontSize: 17, lineHeight: 1.45, color: UI.inkSoft }}>No getaway booked? Holly's flowing, 100% cotton silhouette belongs at a Sunday garden lunch too. Shop Holly at royal-gypsy.com</span>
            </div>
            <span style={{ display: "flex", alignItems: "center", gap: 10, fontSize: 17, fontWeight: 700 }}>
              <CalendarClock size={20} color={UI.primary} /> Tue, Dec 8 · 6:30 PM
            </span>
          </div>
          <div style={{ position: "absolute", right: 28, bottom: 26, display: "flex", gap: 12 }}>
            <Button tone="secondary" icon={RotateCcw} style={{ height: 54, fontSize: 17 }}>
              Make again
            </Button>
            <div style={{ width: 170, height: 54, transform: `scale(${1 - press * 0.05})` }}>
              <Button tone={approved ? "success" : "primary"} icon={Check} style={{ width: "100%", height: "100%", fontSize: 17 }}>
                {approved ? "Approved" : "Approve"}
              </Button>
            </div>
          </div>
          <ClickRing x={APPROVE.x} y={APPROVE.y} t={prog(f, tapAt + 1, 14)} />
          <Cursor x={cx} y={cy} press={press} opacity={prog(f, 1, 5) * (1 - prog(f, prodoAt, 8))} />
        </div>

        {/* Every connected account */}
        {ROWS.map((p, i) => {
          const look = enter(f, prodoAt + 4 + i * 3, { x: 90, y: 0, scale: 0.96, dur: 14 });
          const landed = f >= landAt(i);
          const pulse = interpolate(f, [landAt(i), landAt(i) + 4, landAt(i) + 12], [1, 1.18, 1], CLAMP);
          return (
            <div key={p} style={{ position: "absolute", left: ROW.left, top: ROW.top + i * ROW.gap - 48, width: 560, height: 100, display: "flex", alignItems: "center", gap: 18, padding: "0 22px", background: UI.surface, borderRadius: 18, boxShadow: SHADOW.float, color: UI.ink, ...css(look) }}>
              <span style={{ transform: `scale(${pulse})` }}>
                <PlatformTile platform={p} size={58} radius={16} />
              </span>
              <div style={{ display: "flex", flexDirection: "column", gap: 3, flex: 1 }}>
                <span style={{ fontSize: 22, fontWeight: 800, letterSpacing: "-0.02em" }}>{PLATFORMS[p].label}</span>
                <span style={{ fontSize: 15, color: UI.muted }}>Royal Gypsy</span>
              </div>
              {landed ? (
                <span style={{ transform: `scale(${mix(1.25, 1, prog(f, landAt(i), 8, OUT))})` }}>
                  <Badge tone="success" icon={Check} size={14}>
                    Scheduled · Tue 6:30 PM
                  </Badge>
                </span>
              ) : (
                <Badge size={14}>Connected</Badge>
              )}
            </div>
          );
        })}

        {/* The post flying to each one */}
        {ROWS.map((p, i) => {
          const t = prog(f, flightAt(i), 15, (v) => GLIDE(v));
          if (t <= 0 || t >= 1) return null;
          const to = { x: ROW.left + 22 + 29, y: ROW.top + i * ROW.gap + 2 };
          const ctrl = { x: (adCentre.x + to.x) / 2, y: Math.min(adCentre.y, to.y) - 180 };
          const x = (1 - t) ** 2 * adCentre.x + 2 * (1 - t) * t * ctrl.x + t * t * to.x;
          const y = (1 - t) ** 2 * adCentre.y + 2 * (1 - t) * t * ctrl.y + t * t * to.y;
          const size = mix(1, 0.4, t);
          return <Img key={p} src={asset("ads/080.jpg")} style={{ position: "absolute", left: x - 46 * size, top: y - 57 * size, width: 92 * size, height: 115 * size, objectFit: "cover", borderRadius: 10, boxShadow: "0 16px 30px rgba(0,0,0,0.45)", transform: `rotate(${(1 - t) * -8}deg)` }} />;
        })}
      </BlurX>

      {/* The notification the owner gets */}
      <Toast f={f} at={landAt(4) + 8} />

      <Sfx at={tapAt} name="mouse-click" volume={0.75} />
      <Sfx at={tapAt + 2} name="chime" volume={0.42} />
      <Sfx at={prodoAt} name="k-maximize_004" volume={0.35} />
      <Sfx at={postsAt - 2} name="swoosh" volume={0.45} />
      {ROWS.map((_, i) => (
        <Sfx key={i} at={landAt(i)} name="tick" volume={0.22} />
      ))}
      <Sfx at={landAt(4) + 8} name="k-bong_001" volume={0.35} />
    </AbsoluteFill>
  );
}

function Toast({ f, at }: { f: number; at: number }) {
  const t = spr(f, at, { damping: 18, stiffness: 180 });
  if (f < at) return null;
  return (
    <div style={{ position: "absolute", right: 60, top: 60, width: 440, padding: "16px 18px", borderRadius: 18, background: UI.surface, boxShadow: SHADOW.float, display: "flex", alignItems: "center", gap: 14, color: UI.ink, transform: `translateX(${mix(520, 0, t)}px)` }}>
      <IconTile icon={Bell} size={46} tone="success" />
      <div style={{ display: "flex", flexDirection: "column", gap: 3 }}>
        <span style={{ fontSize: 18, fontWeight: 800 }}>Your week is scheduled</span>
        <span style={{ fontSize: 15, color: UI.muted }}>7 posts, ready to go out on time</span>
      </div>
    </div>
  );
}
