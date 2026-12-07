// "Meet Auto Mail. Other email apps summarize your inbox. Auto Mail gets it done."
// On the music's drop the dot bursts into the logo, the name wipes in beside it, and the lockup rises. Below,
// the difference: other apps give you a summary and leave the to-do list unticked; Auto Mail ticks it off.
import { useCurrentFrame } from "remotion";
import { Check, Mail, Sparkles } from "lucide-react";
import { CAT, FONT, SHADOW, UI } from "../theme";
import { GLIDE, mix, prog, spr, typed } from "../../../engine/motion";
import { Sfx, useScene } from "../../../engine/film";
import { Bloom, CATS, IconTile, LogoMark, MicroLabel, Shot, Word } from "../ui";

const TASKS = ["Reply to Maya", "Book the interview", "Cancel the free trial", "Clear the newsletters"];
const DONE = ["Reply written for Maya", "Interview added to calendar", "Trial cancelled before it charges", "48 newsletters cleared"];
const SUMMARY = "You have 48 new emails. Maya is asking about the proposal. Northwind wants to book an interview. Your Streamly trial ends today.";

const MARK = 220;
const WORDMARK = 720;
const GAP = 50;

export function Meet() {
  const f = useCurrentFrame();
  const S = useScene("meet");
  const otherAt = S.word(3);
  const sumAt = S.word(6);
  const oursAt = S.word(9);
  const getsAt = S.word(11);

  // The burst: from the dot (44 px) to the full mark
  const burst = spr(f, 0, { damping: 10, stiffness: 180, mass: 0.9 });
  const ring = prog(f, 0, 24, (t) => t);
  // The name wipes in on "Auto", the pair slides to stay centred
  const name = prog(f, S.word(1) - 2, 16);
  const lockW = MARK + GAP + WORDMARK;
  const markX = mix(960, 960 - lockW / 2 + MARK / 2, name);
  // Then the lockup rises out of the way
  const rise = prog(f, otherAt - 8, 20, GLIDE);

  const leftIn = spr(f, otherAt - 2, { damping: 18, stiffness: 150 });
  const rightIn = spr(f, oursAt - 2, { damping: 15, stiffness: 160 });
  const dim = prog(f, oursAt, 14);

  return (
    <Shot frames={S.frames} push={0.025}>
      <Bloom at={0} dur={18} strength={0.9} />
      <div style={{ position: "absolute", left: 960 - 300, top: 540 - 300, width: 600, height: 600, borderRadius: 999, border: `6px solid ${UI.primary}`, opacity: (1 - ring) * 0.5, transform: `scale(${mix(0.2, 1.6, ring)})` }} />

      {/* The inbox bursts out of the mark: an envelope in every category colour */}
      {Array.from({ length: 12 }, (_, i) => {
        const t = prog(f, 0, 30);
        const a = (i / 12) * Math.PI * 2 + 0.26;
        const r = mix(70, i % 2 ? 470 : 360, t);
        const c = CAT[CATS[i % 6]];
        return (
          <div key={i} style={{ position: "absolute", left: 960 + Math.cos(a) * r * 1.45 - 34, top: 540 + Math.sin(a) * r - 34, opacity: Math.min(1, t * 6) * (1 - prog(f, 18, 18)), transform: `scale(${mix(0.4, 1, t)}) rotate(${mix(0, i % 2 ? 18 : -18, t)}deg)` }}>
            <IconTile icon={Mail} size={68} fg={c.fg} bg={c.bg} radius={20} />
          </div>
        );
      })}

      {/* The lockup */}
      <div style={{ position: "absolute", inset: 0, transform: `translateY(${mix(0, -345, rise)}px) scale(${mix(1, 0.46, rise)})`, transformOrigin: "50% 50%" }}>
        <LogoMark size={MARK} style={{ position: "absolute", left: markX - MARK / 2, top: 540 - MARK / 2, transform: `scale(${mix(44 / MARK, 1, burst) * mix(1.35, 1, name)}) rotate(${mix(-14, 0, burst)}deg)`, boxShadow: "0 30px 60px rgba(15,23,42,0.18)" }} />
        <div style={{ position: "absolute", left: markX + MARK / 2 + GAP, top: 540 - 95, height: 190, display: "flex", alignItems: "center", fontFamily: FONT, fontSize: 168, fontWeight: 800, letterSpacing: "-0.05em", whiteSpace: "nowrap", clipPath: `inset(-20% ${(1 - name) * 100}% -20% 0)`, transform: `translateX(${mix(-40, 0, name)}px)` }}>
          Auto Mail
        </div>
      </div>

      {/* Other email apps: a summary, and the work still undone */}
      <div style={{ position: "absolute", left: 180, top: 360, width: 740, height: 600, borderRadius: 28, background: "#eef1f5", border: `1px solid ${UI.line}`, padding: 40, display: "flex", flexDirection: "column", gap: 22, opacity: Math.min(1, leftIn * 2) * mix(1, 0.5, dim), transform: `translateY(${mix(80, 0, leftIn)}px) scale(${mix(1, 0.96, dim)})` }}>
        <MicroLabel size={19}>Other email apps</MicroLabel>
        <div style={{ display: "flex", gap: 16, fontSize: 56, fontWeight: 800, letterSpacing: "-0.04em", color: UI.muted, lineHeight: 1.1 }}>
          <Word f={f} at={sumAt}>Summarize</Word>
          <Word f={f} at={S.word(7)}>your</Word>
          <Word f={f} at={S.word(8)}>inbox.</Word>
        </div>
        <div style={{ borderRadius: 18, background: UI.surface, padding: "20px 24px", display: "flex", gap: 14, fontSize: 23, lineHeight: 1.5, color: UI.ink2, minHeight: 170, opacity: prog(f, sumAt, 8) }}>
          <Sparkles size={26} color={UI.faint} style={{ flexShrink: 0, marginTop: 4 }} />
          <span>{typed(SUMMARY, f, sumAt + 2, 0.32)}</span>
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          {TASKS.map((t, i) => (
            <span key={t} style={{ display: "flex", alignItems: "center", gap: 14, fontSize: 24, fontWeight: 600, color: UI.muted, opacity: prog(f, S.word(8) + 4 + i * 4, 10) }}>
              <span style={{ width: 26, height: 26, borderRadius: 8, border: `2.5px solid ${UI.faint}` }} />
              {t}
            </span>
          ))}
        </div>
      </div>

      {/* Auto Mail: the same list, done */}
      <div style={{ position: "absolute", left: 1000, top: 360, width: 740, height: 600, borderRadius: 28, background: UI.surface, boxShadow: `${SHADOW.lift}, 0 0 0 3px ${UI.primary}`, padding: 40, display: "flex", flexDirection: "column", gap: 22, opacity: Math.min(1, rightIn * 2), transform: `translateY(${mix(90, 0, rightIn)}px) scale(${mix(0.92, 1, rightIn)})` }}>
        <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
          <LogoMark size={34} />
          <MicroLabel size={19} color={UI.primary}>Auto Mail</MicroLabel>
        </div>
        <div style={{ display: "flex", gap: 18, fontSize: 76, fontWeight: 900, letterSpacing: "-0.05em", lineHeight: 1.05 }}>
          <Word f={f} at={getsAt}>Gets</Word>
          <Word f={f} at={S.word(12)}>it</Word>
          <Word f={f} at={S.word(13)} color={UI.primary}>done.</Word>
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 16, marginTop: 8 }}>
          {DONE.map((t, i) => {
            const at = getsAt + 2 + i * 8;
            const s = spr(f, at, { damping: 12, stiffness: 260 });
            const row = prog(f, at - 2, 10);
            return (
              <span key={t} style={{ display: "flex", alignItems: "center", gap: 16, padding: "14px 18px", borderRadius: 16, background: UI.successSoft, fontSize: 26, fontWeight: 700, color: UI.ink, opacity: row, transform: `translateX(${mix(30, 0, row)}px)` }}>
                <span style={{ width: 36, height: 36, borderRadius: 99, background: UI.success, display: "grid", placeItems: "center", transform: `scale(${s})`, flexShrink: 0 }}>
                  <Check size={22} color="#fff" strokeWidth={3.4} />
                </span>
                {t}
              </span>
            );
          })}
        </div>
      </div>

      <Sfx at={0} name="impact" volume={1} />
      <Sfx at={1} name="shimmer" volume={0.8} />
      <Sfx at={S.word(1) - 2} name="swoosh" volume={0.5} />
      <Sfx at={otherAt - 8} name="whoosh" volume={0.5} />
      <Sfx at={sumAt + 2} name="k-scroll_003" volume={0.6} />
      <Sfx at={oursAt - 2} name="k-maximize_004" volume={0.8} />
      {DONE.map((t, i) => (
        <Sfx key={t} at={getsAt + 2 + i * 8} name={i % 2 ? "k-confirmation_004" : "k-confirmation_002"} volume={0.8} />
      ))}
      <Sfx at={S.frames - 10} name="whoosh" volume={0.45} />
    </Shot>
  );
}
