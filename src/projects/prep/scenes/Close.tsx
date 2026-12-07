// Close: the film's last hit. The square the phone folded into opens as the Prep lockup, "Know your exam." rises
// word by word with the highlighter on "exam", the app's own line settles underneath, and it all holds.
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { GLIDE, mix, prog, spr } from "../../../engine/motion";
import { Sfx, useScene } from "../../../engine/film";
import { P } from "../theme";
import { Lockup, Marker, Said, Shot, at, sweep } from "../ui";

export function Close() {
  const f = useCurrentFrame();
  const S = useScene("close");
  const prep = S.word(0);
  const know = S.word(1);
  const exam = S.word(3);

  const open = spr(f, 0, { damping: 11, stiffness: 210 });
  const name = spr(f, prep - 3, { damping: 18, stiffness: 150 });
  const rise = prog(f, prep, know - 2 - prep, GLIDE);
  const tag = prog(f, exam + 20, 16);
  const flash = f < 14 ? (f < 2 ? f / 2 : 1 - (f - 2) / 12) : 0;

  return (
    <Shot frames={S.frames} enter="none" exit="none" push={0.025}>
      <AbsoluteFill style={{ background: `radial-gradient(55% 55% at 50% 50%, ${P.yellowSoft} 0%, transparent 70%)`, opacity: flash * 0.9 }} />

      <div style={{ ...at(960, mix(540, 360, rise)), transform: `translate(-50%, -50%) scale(${mix(1, 0.72, rise)})` }}>
        <Lockup open={open} p={prog(f, 2, 10)} name={name} />
      </div>
      <div style={{ ...at(0, 540), width: 1920, color: P.ink, fontSize: 156, fontWeight: 800, letterSpacing: "-0.05em", lineHeight: 1.05 }}>
        <Said words={["Know", "your", "exam."]} times={[1, 2, 3].map((i) => S.word(i))} f={f} render={(w, i) => (i === 2 ? <Marker k={sweep(f, exam + 4, 11)}>{w}</Marker> : w)} />
      </div>
      <div style={{ ...at(0, 760), width: 1920, textAlign: "center", fontFamily: P.font, fontSize: 40, fontWeight: 600, color: P.muted, letterSpacing: "-0.01em", opacity: tag, transform: `translateY(${mix(20, 0, tag)}px)` }}>
        Explore. Learn. Ace.
      </div>

      <Sfx at={0} name="impact" volume={0.18} />
      <Sfx at={0} name="subdrop" volume={0.14} />
      <Sfx at={prep - 3} name="shimmer" volume={0.5} />
      <Sfx at={exam + 4} name="swoosh" volume={0.45} />
      <Sfx at={exam + 20} name="chime" volume={0.4} />
    </Shot>
  );
}
