// "motionkit. Make it move.": the mark draws its corners and pops, the name wipes out from behind it,
// the line rises in as it's spoken, then the command that starts a new film
import { useCurrentFrame } from "remotion";
import { Terminal } from "lucide-react";
import { useScene, Sfx } from "../../../engine/film";
import { mix, prog } from "../../../engine/motion";
import { useLayout } from "../../../engine/layout";
import { Area, Flash, Headline, LogoReveal, Pill, SceneShell, useTheme } from "../../../kit";
import { Mark } from "../Mark";

export function Close() {
  const f = useCurrentFrame();
  const S = useScene("close");
  const t = useTheme();
  const { u, wide } = useLayout();
  const words = S.words();
  const size = wide ? 150 : 110;
  const cta = S.wordEnd(words.length - 1) + 10;
  return (
    <SceneShell enter="zoom" leave="fade" outFrames={16} drift={0.05}>
      <Area gap={wide ? 64 : 52}>
        <LogoReveal mark={<Mark size={size * u} draw={prog(f, 2, 16)} />} name="motionkit" size={size} />
        <Headline words={words.slice(1)} size={wide ? 64 : 54} color={t.soft} accent={[2]} />
        <div style={{ opacity: prog(f, cta, 10), transform: `translateY(${mix(30 * u, 0, prog(f, cta, 14))}px)` }}>
          <Pill tone="line" icon={Terminal} size={26} style={{ fontFamily: t.mono }}>
            npm run new my-video
          </Pill>
        </div>
      </Area>
      <Flash at={0} dur={14} strength={0.5} />
      <Sfx at={0} name="impact" volume={0.5} />
      <Sfx at={6} name="whoosh" volume={0.4} />
      <Sfx at={14} name="shimmer" volume={0.3} />
      <Sfx at={cta} name="pop" volume={0.4} />
    </SceneShell>
  );
}
