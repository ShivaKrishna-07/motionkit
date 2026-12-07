// Meet: the drop. The black square the lecture folded into springs open as the Prep mark, the wordmark slides out
// on "Prep", then the lockup rises for the promise: other apps know your notes (said, then dimmed), Prep knows
// your exam, with the highlighter swept behind "exam".
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { GLIDE, mix, prog, spr } from "../../../engine/motion";
import { Sfx, useScene } from "../../../engine/film";
import { P } from "../theme";
import { Lockup, Marker, Said, Shot, at, sweep } from "../ui";

export function Meet() {
  const f = useCurrentFrame();
  const S = useScene("meet");
  const prep = S.word(1);
  const other = S.word(2);
  const prep2 = S.word(7);
  const exam = S.word(10);

  // The mark opens from the 64 px square on the drop, with a bounce; the wordmark slides out on "Prep"
  const open = spr(f, 0, { damping: 11, stiffness: 210 });
  const name = spr(f, prep - 2, { damping: 18, stiffness: 150 });
  // The lockup rises on "Other"
  const rise = prog(f, other - 4, 18, GLIDE);
  const dim = mix(1, 0.42, prog(f, prep2 - 4, 12));
  const flash = f < 14 ? (f < 2 ? f / 2 : 1 - (f - 2) / 12) : 0;

  return (
    <Shot frames={S.frames} enter="none" exit="whipL" push={0.03}>
      <AbsoluteFill style={{ background: `radial-gradient(55% 55% at 50% 50%, ${P.yellowSoft} 0%, transparent 70%)`, opacity: flash * 0.9 }} />

      <div style={{ ...at(960, mix(540, 270, rise)), transform: `translate(-50%, -50%) scale(${mix(1, 0.58, rise)})` }}>
        <Lockup open={open} p={prog(f, 2, 10)} name={name} />
      </div>

      <div style={{ ...at(0, 520), width: 1920, color: P.muted, fontSize: 78, fontWeight: 600, letterSpacing: "-0.03em", opacity: dim }}>
        <Said words={["Other", "apps", "know", "your", "notes."]} times={[2, 3, 4, 5, 6].map((i) => S.word(i))} f={f} />
      </div>
      <div style={{ ...at(0, 660), width: 1920, color: P.ink, fontSize: 150, fontWeight: 800, letterSpacing: "-0.05em", lineHeight: 1.05 }}>
        <Said words={["Prep", "knows", "your", "exam."]} times={[7, 8, 9, 10].map((i) => S.word(i))} f={f} render={(w, i) => (i === 3 ? <Marker k={sweep(f, exam + 4, 11)}>{w}</Marker> : w)} />
      </div>

      <Sfx at={0} name="impact" volume={0.18} />
      <Sfx at={0} name="subdrop" volume={0.14} />
      <Sfx at={prep - 2} name="shimmer" volume={0.5} />
      <Sfx at={other - 6} name="whoosh" volume={0.45} />
      <Sfx at={prep2} name="pop" volume={0.5} />
      <Sfx at={exam + 4} name="swoosh" volume={0.45} />
      <Sfx at={S.frames - 12} name="whip" volume={0.45} />
    </Shot>
  );
}
