// The end: the brand, and the one thing to do next
import { useCurrentFrame } from "remotion";
import { ArrowRight } from "lucide-react";
import { useScene, Sfx } from "../../../engine/film";
import { mix, prog } from "../../../engine/motion";
import { useLayout } from "../../../engine/layout";
import { Area, LogoReveal, Pill, SceneShell, useTheme } from "../../../kit";

export function Close() {
  const f = useCurrentFrame();
  const S = useScene("close");
  const t = useTheme();
  const { u } = useLayout();
  const cta = S.word(2);
  const mark = <div style={{ width: "100%", height: "100%", borderRadius: "26%", background: t.accent }} />;
  return (
    <SceneShell enter="whipL" leave="fade" outFrames={14}>
      <Area gap={70}>
        <LogoReveal mark={mark} name="Brand" size={140} />
        <div style={{ opacity: prog(f, cta, 10), transform: `translateY(${mix(30 * u, 0, prog(f, cta, 14))}px)` }}>
          <Pill tone="accent" icon={ArrowRight} size={30}>
            yoursite.com
          </Pill>
        </div>
      </Area>
      <Sfx at={0} name="impact" volume={0.5} />
      <Sfx at={8} name="whoosh" volume={0.4} />
      <Sfx at={cta} name="pop" volume={0.4} />
    </SceneShell>
  );
}
