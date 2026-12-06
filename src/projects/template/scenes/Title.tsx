// The opening: the name slams in on the first word, the promise rises in under it. The voice line plays over
// it (and shows as captions on vertical), so the screen says it shorter.
import { useScene, Sfx } from "../../../engine/film";
import { useLayout } from "../../../engine/layout";
import { Area, Headline, SceneShell, Slam, useTheme } from "../../../kit";

export function Title() {
  const S = useScene("title");
  const t = useTheme();
  const { vertical } = useLayout();
  return (
    <SceneShell enter="zoom" leave="whipL">
      <Area gap={28}>
        <Slam at={S.word(0)} size={vertical ? 120 : 150}>
          Your product
        </Slam>
        <Headline words="does one thing brilliantly." at={S.word(2)} size={vertical ? 56 : 64} color={t.soft} />
      </Area>
      <Sfx at={S.word(0)} name="k-drop_002" volume={0.7} />
    </SceneShell>
  );
}
