// Hook: ten at night, the exam at ten in the morning. A lock screen and a countdown ticking toward it; the exam's
// reminder drops on "exam", the clock rolls to 10:00 on "ten", and the camera dives into the phone.
import { useCurrentFrame } from "remotion";
import { CalendarDays, Flashlight, Camera } from "lucide-react";
import { DECEL, mix, prog, spr } from "../../../engine/motion";
import { Sfx, useScene } from "../../../engine/film";
import { P } from "../theme";
import { Marker, Phone, Shot, at, sweep } from "../ui";

/** The countdown runs fast, like a heartbeat: one second every TICK frames */
const TICK = 10;

const clock = (s: number) => {
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const x = s % 60;
  return `${h}:${String(m).padStart(2, "0")}:${String(x).padStart(2, "0")}`;
};

/** Digits that roll from one time to the next */
function Roll({ from, to, k }: { from: string; to: string; k: number }) {
  return (
    <div style={{ display: "grid", height: "1em", overflow: "hidden", justifyItems: "center" }}>
      <div style={{ gridArea: "1 / 1", transform: `translateY(${-k * 100}%)`, opacity: 1 - k * 0.6 }}>{from}</div>
      <div style={{ gridArea: "1 / 1", transform: `translateY(${(1 - k) * 100}%)` }}>{to}</div>
    </div>
  );
}

export function Hook() {
  const f = useCurrentFrame();
  const S = useScene("hook");
  const exam = S.word(1);
  const tomorrow = S.word(3);
  const morning = S.word(4);
  const ten = S.word(6);

  const left = 12 * 3600 + Math.ceil((ten - f) / TICK);
  const tickFrames = Array.from({ length: Math.ceil(S.frames / TICK) }, (_, i) => ten - Math.floor(ten / TICK) * TICK + i * TICK).filter((t) => t > 0 && t < S.frames - 12);

  const notif = spr(f, exam, { damping: 15, stiffness: 190 });
  const row3 = prog(f, tomorrow, 14);
  const roll = prog(f, ten, 9, DECEL);
  const punch = 1 + 0.05 * Math.max(0, 1 - Math.abs(f - ten - 2) / 8);
  const float = Math.sin(f / 28) * 6;

  return (
    <Shot frames={S.frames} enter="none" exit="zoom" origin="26.5% 50%" push={0.04} outDur={12}>
      {/* The lock screen */}
      <div style={at(300, 97 + float)}>
        <Phone width={430}>
          <div style={{ position: "absolute", inset: 0, background: "linear-gradient(165deg, #F4EFE3 0%, #FBF9F4 46%, #ECE5D6 100%)" }} />
          <div style={{ position: "absolute", top: 118, left: 0, right: 0, textAlign: "center", fontSize: 23, fontWeight: 600, color: P.muted }}>Monday, 14 April</div>
          <div style={{ position: "absolute", top: 150, left: 0, right: 0, display: "flex", justifyContent: "center", fontSize: 118, fontWeight: 700, letterSpacing: "-0.04em", lineHeight: 1, fontVariantNumeric: "tabular-nums" }}>
            <Roll from="9:59" to="10:00" k={roll} />
          </div>
          <div
            style={{
              position: "absolute",
              top: 318,
              left: 18,
              right: 18,
              padding: "18px 20px",
              borderRadius: 24,
              background: "rgba(255,255,255,0.94)",
              boxShadow: "0 12px 30px rgba(0,0,0,0.12)",
              opacity: Math.min(1, notif * 1.6),
              transform: `translateY(${mix(-70, 0, notif)}px) scale(${mix(0.9, 1, notif)})`,
            }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
              <div style={{ width: 30, height: 30, borderRadius: 8, background: P.ink, display: "flex", alignItems: "center", justifyContent: "center" }}>
                <CalendarDays size={18} color="#fff" strokeWidth={2.2} />
              </div>
              <span style={{ fontSize: 17, fontWeight: 600, color: P.muted, flex: 1 }}>Calendar</span>
              <span style={{ fontSize: 16, color: P.faint }}>now</span>
            </div>
            <div style={{ fontSize: 22, fontWeight: 700, marginTop: 12, letterSpacing: "-0.01em" }}>Exam · Operating Systems</div>
            <div style={{ fontSize: 19, color: P.muted, marginTop: 4 }}>Tomorrow, 10:00 AM · Hall 204</div>
          </div>
          {[Flashlight, Camera].map((Icon, i) => (
            <div key={i} style={{ position: "absolute", bottom: 46, [i ? "right" : "left"]: 46, width: 62, height: 62, borderRadius: 99, background: "rgba(0,0,0,0.07)", display: "flex", alignItems: "center", justifyContent: "center" }}>
              <Icon size={26} color={P.ink} strokeWidth={1.8} />
            </div>
          ))}
          <div style={{ position: "absolute", bottom: 16, left: "50%", width: 130, height: 5, marginLeft: -65, borderRadius: 9, background: P.ink, opacity: 0.8 }} />
        </Phone>
      </div>

      {/* The countdown */}
      <div style={{ ...at(870, 280), fontFamily: P.font, color: P.ink }}>
        <div style={{ fontSize: 58, fontWeight: 700, color: P.muted, letterSpacing: "-0.02em" }}>Exam in</div>
        <div style={{ fontSize: 212, fontWeight: 800, letterSpacing: "-0.05em", lineHeight: 1, marginTop: 6, fontVariantNumeric: "tabular-nums", transform: `scale(${punch})`, transformOrigin: "left center" }}>{clock(left)}</div>
        <div style={{ fontSize: 58, fontWeight: 700, letterSpacing: "-0.025em", marginTop: 34, opacity: row3, transform: `translateY(${mix(30, 0, row3)}px)`, filter: row3 < 1 ? `blur(${(1 - row3) * 6}px)` : undefined }}>
          Tomorrow, <Marker k={sweep(f, morning, 10)}>10:00 AM</Marker>
        </div>
      </div>

      {tickFrames.map((t) => (
        <Sfx key={t} at={t} name="k-tick_002" volume={0.55} />
      ))}
      <Sfx at={exam} name="k-confirmation_002" volume={0.7} />
      <Sfx at={tomorrow} name="pop" volume={0.35} />
      <Sfx at={morning} name="swoosh" volume={0.4} />
      <Sfx at={ten} name="switch" volume={0.8} />
      <Sfx at={S.frames - 13} name="whoosh" volume={0.5} />
    </Shot>
  );
}

