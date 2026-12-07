// "Auto Mail. Your inbox, done in five minutes a day."
// The logo lands with the name, the promise rises word by word with "five minutes" in blue, then what it does
// in five words and the one thing to do next. It holds to the end while the music finishes.
import { useCurrentFrame } from "remotion";
import { ArrowRight, BriefcaseBusiness, FolderOpen, MessageCircleQuestion, Repeat2, Sun } from "lucide-react";
import { SHADOW, UI } from "../theme";
import { mix, prog, spr } from "../../../engine/motion";
import { Sfx, useScene } from "../../../engine/film";
import { Bloom, LogoMark, Shot, Word } from "../ui";

const DOES = [
  { icon: FolderOpen, label: "Sorts" },
  { icon: Sun, label: "Briefs" },
  { icon: MessageCircleQuestion, label: "Answers" },
  { icon: Repeat2, label: "Remembers" },
  { icon: BriefcaseBusiness, label: "Tracks" },
];
const LINE = ["Your", "inbox,", "done", "in", "five", "minutes", "a", "day."];

export function Close() {
  const f = useCurrentFrame();
  const S = useScene("close");
  const mark = spr(f, 3, { damping: 11, stiffness: 190 });
  const name = prog(f, S.word(0) - 2, 16);
  const doesAt = S.word(9) + 8;
  const cta = spr(f, doesAt + 14, { damping: 14, stiffness: 200 });
  const shine = prog(f, doesAt + 26, 22, (t) => t);

  return (
    <Shot frames={S.frames} out={0} push={0.025}>
      <Bloom at={3} dur={20} strength={0.7} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 240, display: "flex", justifyContent: "center", alignItems: "center", gap: 40 }}>
        <LogoMark size={150} style={{ transform: `scale(${mix(0.2, 1, mark)}) rotate(${mix(-12, 0, mark)}deg)`, opacity: Math.min(1, mark * 3), boxShadow: "0 26px 50px rgba(15,23,42,0.16)" }} />
        <span style={{ fontSize: 132, fontWeight: 800, letterSpacing: "-0.05em", whiteSpace: "nowrap", clipPath: `inset(-20% ${(1 - name) * 100}% -20% 0)`, transform: `translateX(${mix(-30, 0, name)}px)` }}>Auto Mail</span>
      </div>

      <div style={{ position: "absolute", left: 0, right: 0, top: 480, display: "flex", justifyContent: "center", gap: 22, fontSize: 78, fontWeight: 800, letterSpacing: "-0.045em" }}>
        {LINE.map((w, i) => (
          <Word key={i} f={f} at={S.word(i + 2)} color={i === 4 || i === 5 ? UI.primary : undefined}>
            {w}
          </Word>
        ))}
      </div>

      <div style={{ position: "absolute", left: 0, right: 0, top: 650, display: "flex", justifyContent: "center", gap: 40 }}>
        {DOES.map((d, i) => {
          const t = prog(f, doesAt + i * 3, 12);
          return (
            <span key={d.label} style={{ display: "flex", alignItems: "center", gap: 12, fontSize: 30, fontWeight: 700, color: UI.muted, opacity: t, transform: `translateY(${mix(18, 0, t)}px)` }}>
              <d.icon size={30} color={UI.primary} strokeWidth={2.4} /> {d.label}
            </span>
          );
        })}
      </div>

      <div style={{ position: "absolute", left: 0, right: 0, top: 780, display: "flex", justifyContent: "center" }}>
        <span style={{ position: "relative", overflow: "hidden", display: "flex", alignItems: "center", gap: 18, padding: "26px 46px", borderRadius: 999, background: UI.ink, color: "#fff", fontSize: 38, fontWeight: 800, letterSpacing: "-0.02em", boxShadow: SHADOW.lift, opacity: Math.min(1, cta * 2), transform: `scale(${mix(0.7, 1, cta)})` }}>
          <span style={{ width: 44, height: 44, borderRadius: 99, background: "#fff", color: "#4285f4", display: "grid", placeItems: "center", fontSize: 26, fontWeight: 900 }}>G</span>
          Connect your Gmail
          <ArrowRight size={38} strokeWidth={2.8} style={{ transform: `translateX(${4 * Math.sin(f / 6)}px)` }} />
          <span style={{ position: "absolute", top: 0, bottom: 0, left: `${mix(-30, 130, shine)}%`, width: "18%", background: "linear-gradient(90deg, rgba(255,255,255,0), rgba(255,255,255,0.28), rgba(255,255,255,0))", transform: "skewX(-20deg)" }} />
        </span>
      </div>

      <Sfx at={3} name="impact" volume={0.9} />
      <Sfx at={4} name="shimmer" volume={0.7} />
      <Sfx at={S.word(0) - 2} name="swoosh" volume={0.45} />
      {DOES.map((d, i) => (
        <Sfx key={d.label} at={doesAt + i * 3} name="k-tick_002" volume={0.6} rate={1 + i * 0.05} />
      ))}
      <Sfx at={doesAt + 14} name="pop" volume={0.8} />
      <Sfx at={doesAt + 26} name="shimmer" volume={0.35} />
    </Shot>
  );
}
