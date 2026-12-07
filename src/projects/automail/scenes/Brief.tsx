// "Every morning, a one-minute brief of what matters today. Read it, or listen on the way."
// A phone at 7:30 AM: the brief fills in card by card (the interview, the rent, the reply someone is waiting
// for), each with its one-tap action. Beside it "Your day, in one minute." and two ways to take it; on
// "listen" the player opens and the brief plays as audio.
import { useCurrentFrame } from "remotion";
import { BatteryFull, BookOpen, CalendarPlus, Headphones, IndianRupee, Pause, Reply, Signal, type LucideIcon } from "lucide-react";
import { SHADOW, UI, type Cat } from "../theme";
import { mix, prog, spr } from "../../../engine/motion";
import { Sfx, useScene } from "../../../engine/film";
import { Button, CatChip, LogoMark, MicroLabel, Phone, Shot, Waveform, Word } from "../ui";

const ITEMS: { cat: Cat; title: string; sub: string; action: string; icon: LucideIcon; word: number }[] = [
  { cat: "Job", title: "Interview at 11:00 AM", sub: "Northwind Labs · Google Meet", action: "Add to calendar", icon: CalendarPlus, word: 3 },
  { cat: "Finance", title: "Rent due tomorrow", sub: "₹18,000 to Sunrise Homes", action: "Pay now", icon: IndianRupee, word: 6 },
  { cat: "Professional", title: "Maya is waiting for you", sub: "Q3 proposal · 9 days", action: "Reply", icon: Reply, word: 8 },
];
const PHONE = { x: 250, y: 74, w: 430 };

export function Brief() {
  const f = useCurrentFrame();
  const S = useScene("brief");
  const readAt = S.word(9);
  const orAt = S.word(11);
  const listenAt = S.word(12);
  const phone = spr(f, 0, { damping: 18, stiffness: 140 });
  const player = spr(f, listenAt, { damping: 16, stiffness: 170 });
  const mini = spr(f, listenAt + 4, { damping: 16, stiffness: 200 });
  const play = prog(f, listenAt + 6, S.frames - listenAt - 6, (t) => t);

  return (
    <Shot frames={S.frames}>
      <div style={{ position: "absolute", left: PHONE.x, top: PHONE.y, opacity: Math.min(1, phone * 2), transform: `translateY(${mix(120, 0, phone)}px) rotate(${mix(-4, 0, phone)}deg)` }}>
        <Phone w={PHONE.w}>
          <div style={{ position: "absolute", left: 30, right: 30, top: 20, display: "flex", alignItems: "center", fontSize: 17, fontWeight: 700 }}>
            7:30
            <span style={{ flex: 1 }} />
            <Signal size={16} strokeWidth={2.6} />
            <BatteryFull size={20} strokeWidth={2.2} style={{ marginLeft: 6 }} />
          </div>
          <div style={{ position: "absolute", left: 22, right: 22, top: 70, display: "flex", flexDirection: "column", gap: 14, transform: `translateY(${-prog(f, readAt, 24) * 30}px)` }}>
            <div style={{ display: "flex", alignItems: "center", gap: 12, ...fade(f, 6) }}>
              <LogoMark size={40} />
              <div style={{ display: "flex", flexDirection: "column" }}>
                <span style={{ fontSize: 24, fontWeight: 800, letterSpacing: "-0.02em" }}>Morning brief</span>
                <span style={{ fontSize: 15, fontWeight: 600, color: UI.muted }}>Monday, Dec 8 · 1 min</span>
              </div>
            </div>
            <span style={{ fontSize: 34, fontWeight: 800, letterSpacing: "-0.03em", marginTop: 8, ...fade(f, S.word(1)) }}>Good morning ☀</span>
            <span style={{ fontSize: 18, color: UI.muted, marginTop: -8, ...fade(f, S.word(1) + 3) }}>3 things matter today.</span>
            {ITEMS.map((it) => {
              const at = S.word(it.word) - 2;
              const s = spr(f, at, { damping: 15, stiffness: 190 });
              return (
                <div key={it.title} style={{ borderRadius: 20, background: UI.surface, boxShadow: SHADOW.card, padding: 18, display: "flex", flexDirection: "column", gap: 8, opacity: Math.min(1, s * 2), transform: `translateY(${mix(40, 0, s)}px) scale(${mix(0.9, 1, s)})` }}>
                  <CatChip cat={it.cat} size={14} />
                  <span style={{ fontSize: 22, fontWeight: 800, letterSpacing: "-0.02em" }}>{it.title}</span>
                  <span style={{ fontSize: 16, color: UI.muted }}>{it.sub}</span>
                  <Button tone="soft" icon={it.icon} size={16} style={{ alignSelf: "flex-start", marginTop: 4 }}>
                    {it.action}
                  </Button>
                </div>
              );
            })}
          </div>
          {/* The mini player once it's playing */}
          <div style={{ position: "absolute", left: 16, right: 16, bottom: 22, borderRadius: 20, background: UI.ink, color: "#fff", padding: "14px 18px", display: "flex", alignItems: "center", gap: 14, opacity: mini, transform: `translateY(${mix(90, 0, mini)}px)` }}>
            <span style={{ width: 40, height: 40, borderRadius: 99, background: "#fff", display: "grid", placeItems: "center" }}>
              <Pause size={20} color={UI.ink} fill={UI.ink} />
            </span>
            <Waveform n={22} w={200} h={34} progress={play} color="#8ab4f8" rest="rgba(255,255,255,0.3)" seed="mini" />
            <span style={{ fontSize: 15, fontWeight: 700, fontVariantNumeric: "tabular-nums" }}>{clock(play * 12)}</span>
          </div>
        </Phone>
      </div>

      {/* Beside the phone */}
      <div style={{ position: "absolute", left: 850, top: 190, width: 930, display: "flex", flexDirection: "column" }}>
        <div style={fade(f, S.word(0))}>
          <MicroLabel size={22} color={UI.primary}>Every morning · 7:30 AM</MicroLabel>
        </div>
        <div style={{ marginTop: 22, fontSize: 108, fontWeight: 900, letterSpacing: "-0.05em", lineHeight: 1.02 }}>
          <div style={{ display: "flex", gap: 26 }}>
            <Word f={f} at={S.word(2)}>Your</Word>
            <Word f={f} at={S.word(2) + 3}>day,</Word>
          </div>
          <div style={{ display: "flex", gap: 26 }}>
            <Word f={f} at={S.word(3)}>in</Word>
            <Word f={f} at={S.word(3) + 3} color={UI.primary}>one</Word>
            <Word f={f} at={S.word(3) + 6} color={UI.primary}>minute.</Word>
          </div>
        </div>
        <div style={{ display: "flex", gap: 18, marginTop: 50 }}>
          {[
            { at: readAt, icon: BookOpen, label: "Read it", on: f < listenAt },
            { at: orAt, icon: Headphones, label: "Listen", on: f >= listenAt },
          ].map((p) => {
            const s = spr(f, p.at, { damping: 14, stiffness: 220 });
            return (
              <span key={p.label} style={{ display: "flex", alignItems: "center", gap: 14, padding: "18px 30px", borderRadius: 999, fontSize: 32, fontWeight: 800, background: p.on ? UI.ink : UI.surface, color: p.on ? "#fff" : UI.ink, boxShadow: SHADOW.card, opacity: Math.min(1, s * 2), transform: `scale(${mix(0.7, 1, s)})` }}>
                <p.icon size={32} strokeWidth={2.4} /> {p.label}
              </span>
            );
          })}
        </div>
        {/* The player */}
        <div style={{ marginTop: 34, width: 860, borderRadius: 28, background: UI.surface, boxShadow: SHADOW.lift, padding: "28px 34px", display: "flex", alignItems: "center", gap: 28, opacity: Math.min(1, player * 2), transform: `translateY(${mix(60, 0, player)}px) scale(${mix(0.92, 1, player)})`, transformOrigin: "0% 0%" }}>
          <span style={{ width: 92, height: 92, borderRadius: 99, background: UI.primary, display: "grid", placeItems: "center", flexShrink: 0, boxShadow: `0 0 0 ${10 + 6 * Math.sin(f / 4)}px ${UI.primarySoft}` }}>
            <Pause size={40} color="#fff" fill="#fff" />
          </span>
          <div style={{ display: "flex", flexDirection: "column", gap: 12, flex: 1 }}>
            <div style={{ display: "flex", alignItems: "baseline", gap: 14 }}>
              <span style={{ fontSize: 30, fontWeight: 800 }}>Morning brief</span>
              <span style={{ flex: 1 }} />
              <span style={{ fontSize: 24, fontWeight: 700, color: UI.muted, fontVariantNumeric: "tabular-nums" }}>{clock(play * 12)} / 1:00</span>
            </div>
            <Waveform n={46} w={640} h={78} progress={play * 0.25} seed="brief" />
          </div>
        </div>
      </div>

      <Sfx at={2} name="swoosh" volume={0.45} />
      {ITEMS.map((it) => (
        <Sfx key={it.title} at={S.word(it.word) - 2} name="pop" volume={0.6} />
      ))}
      <Sfx at={readAt} name="k-select_003" volume={0.7} />
      <Sfx at={orAt} name="k-select_003" volume={0.6} rate={1.1} />
      <Sfx at={listenAt} name="k-toggle_002" volume={0.9} />
      <Sfx at={listenAt + 2} name="k-maximize_008" volume={0.6} />
      <Sfx at={S.frames - 10} name="whoosh" volume={0.45} />
    </Shot>
  );
}

const fade = (f: number, at: number) => {
  const t = prog(f, at, 12);
  return { opacity: t, transform: `translateY(${mix(14, 0, t)}px)` };
};

const clock = (s: number) => `0:${String(Math.floor(s)).padStart(2, "0")}`;
