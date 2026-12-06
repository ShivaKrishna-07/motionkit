// 0–3.8 s. "This is the hardest screen in business." An empty New post screen at night: the cursor blinks, the
// clock races towards midnight, reminders pile up, and nothing gets posted. Grey: nothing has colour yet.
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { Bell, ChevronRight, ImagePlus, MapPin, Users } from "lucide-react";
import { FONT, GREY, OUT } from "../../theme";
import { CLAMP, mix, prog, SpokenWords, spr } from "../../../../engine/motion";
import { Sfx, useScene } from "../../../../engine/film";
import { Reel } from "../reel";

const NOTES = [
  { text: "Reminder: post something today", at: 22 },
  { text: "6 days since your last post", at: 50 },
  { text: "Your competitor just posted", at: 78 },
];

export function Blank() {
  const f = useCurrentFrame();
  const S = useScene("blank");
  const words = S.words();
  const minutes = 21 * 60 + 41 + Math.floor(f * 1.15);
  const clock = `${((Math.floor(minutes / 60) + 11) % 12) + 1}:${String(minutes % 60).padStart(2, "0")}`;
  const push = interpolate(f, [0, S.frames], [1, 1.06], CLAMP);
  const rise = prog(f, 0, 18, OUT);

  return (
    <Reel frames={S.frames}>
      <AbsoluteFill style={{ fontFamily: FONT, transform: `scale(${push})` }}>
        {/* The line */}
        <div style={{ position: "absolute", left: 150, top: 330, width: 820, display: "flex", flexDirection: "column", alignItems: "flex-start", gap: 4 }}>
          <SpokenWords words={words.slice(0, 4)} style={{ justifyContent: "flex-start", fontSize: 96, fontWeight: 800, letterSpacing: "-0.045em", lineHeight: 1.05, color: GREY.ink }} />
          <SpokenWords words={words.slice(4)} style={{ justifyContent: "flex-start", fontSize: 96, fontWeight: 800, letterSpacing: "-0.045em", lineHeight: 1.05, color: GREY.ink }} />
        </div>

        {/* The phone, waiting */}
        <div style={{ position: "absolute", left: 1150, top: 130, width: 400, height: 820, borderRadius: 56, background: "#050506", padding: 11, boxShadow: "0 50px 100px rgba(0,0,0,0.6)", transform: `translateY(${mix(80, 0, rise)}px)`, opacity: rise, filter: "grayscale(1)" }}>
          <div style={{ position: "relative", width: 378, height: 798, borderRadius: 46, background: "#f4f5f7", overflow: "hidden", color: "#15171c" }}>
            <div style={{ height: 50, display: "flex", alignItems: "center", justifyContent: "space-between", padding: "0 30px", fontSize: 16, fontWeight: 700 }}>
              <span style={{ fontVariantNumeric: "tabular-nums" }}>{clock}</span>
              <span style={{ width: 90, height: 26, borderRadius: 99, background: "#050506" }} />
              <span style={{ fontSize: 13 }}>●●●</span>
            </div>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "10px 20px 14px", borderBottom: "1px solid #e2e5eb" }}>
              <span style={{ fontSize: 15, color: "#8a909c" }}>Cancel</span>
              <span style={{ fontSize: 18, fontWeight: 800 }}>New post</span>
              <span style={{ fontSize: 15, fontWeight: 700, color: "#b9bec9" }}>Share</span>
            </div>
            <div style={{ margin: 18, height: 300, borderRadius: 16, border: "2px dashed #c3c8d1", display: "grid", placeItems: "center", color: "#9aa0ab" }}>
              <ImagePlus size={54} strokeWidth={1.6} />
            </div>
            <div style={{ margin: "0 22px", fontSize: 17, color: "#9aa0ab", display: "flex", alignItems: "center" }}>
              Write a caption…
              {Math.floor(f / 9) % 2 === 0 && <span style={{ width: 2, height: 22, background: "#15171c", marginLeft: 4 }} />}
            </div>
            {[
              { icon: Users, label: "Tag people" },
              { icon: MapPin, label: "Add location" },
            ].map((r) => (
              <div key={r.label} style={{ display: "flex", alignItems: "center", gap: 12, margin: "22px 22px 0", paddingTop: 18, borderTop: "1px solid #e2e5eb", fontSize: 16, color: "#555b69" }}>
                <r.icon size={20} /> {r.label}
                <ChevronRight size={18} style={{ marginLeft: "auto" }} />
              </div>
            ))}
            {/* Reminders piling up */}
            {NOTES.map((n, i) => {
              const t = spr(f, n.at, { damping: 16, stiffness: 200 });
              const older = NOTES.filter((m) => m.at > n.at && f >= m.at).length;
              if (f < n.at) return null;
              return (
                <div key={n.text} style={{ position: "absolute", left: 12, right: 12, top: 56 + older * 10, display: "flex", alignItems: "center", gap: 10, padding: "12px 14px", borderRadius: 18, background: "rgba(40,42,48,0.92)", color: "#fff", fontSize: 14, fontWeight: 600, boxShadow: "0 10px 24px rgba(0,0,0,0.3)", transform: `translateY(${mix(-90, 0, t)}px) scale(${1 - older * 0.05})`, opacity: Math.min(1, t * 2) * (1 - older * 0.25), zIndex: 10 + i }}>
                  <span style={{ width: 30, height: 30, borderRadius: 8, background: "#5d6270", display: "grid", placeItems: "center" }}>
                    <Bell size={16} />
                  </span>
                  {n.text}
                </div>
              );
            })}
          </div>
        </div>
      </AbsoluteFill>

      {Array.from({ length: Math.floor(S.frames / 15) }, (_, i) => (
        <Sfx key={i} at={i * 15} name="tick" volume={0.6} />
      ))}
      {NOTES.map((n) => (
        <Sfx key={n.at} at={n.at} name="k-bong_001" volume={0.45} />
      ))}
      <Sfx at={S.frames - 7} name="whoosh" volume={0.6} />
    </Reel>
  );
}
