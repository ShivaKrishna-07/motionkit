// The hook: "Every frame. Written in code." slamming in as the voice says those words, over the code that
// draws it scrolling past, tilted back in 3D
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { useScene, Sfx } from "../../../engine/film";
import { Stage } from "../../../engine/motion";
import { useLayout } from "../../../engine/layout";
import { Area, SceneShell, Slam, useTheme } from "../../../kit";

/** Real lines from motionkit's own scenes and timelines */
const CODE = [
  'const S = useScene("hook");',
  "<Slam at={S.word(2)}>Every frame.</Slam>",
  "export const { SCENES } = buildTimeline({ plan, voice });",
  '<Sfx at={S.word(8)} name="impact" volume={0.45} />',
  "const k = spr(f, at, { damping: 13, stiffness: 260 });",
  '<SceneShell enter="zoom" leave="whipL">',
  "transform: `scale(${mix(1.6, 1, k)})`,",
  "<Headline words={S.words()} accent={[8, 9, 10]} />",
  "const tip = getPointAtLength(d, getLength(d) * k);",
  '{ id: "beat", lines: [["beat", 0.2]], tail: 0.8 },',
  "<Captions spoken={SPOKEN} />",
  "beat: 60 / BPM, offset: firstBeat,",
];

/** Strings and numbers in the accent, the rest faint */
function Tinted({ line }: { line: string }) {
  const t = useTheme();
  return (
    <>
      {line.split(/("[^"]*"|`[^`]*`|\b\d+(?:\.\d+)?\b)/).map((part, i) => (
        <span key={i} style={{ color: i % 2 ? t.accent : undefined, opacity: i % 2 ? 0.8 : 1 }}>
          {part}
        </span>
      ))}
    </>
  );
}

function CodeWall() {
  const f = useCurrentFrame();
  const t = useTheme();
  const { u, width } = useLayout();
  const lineH = 50 * u;
  const loop = lineH * CODE.length;
  return (
    <AbsoluteFill style={{ maskImage: "linear-gradient(transparent 0%, black 30%, black 70%, transparent 100%)", WebkitMaskImage: "linear-gradient(transparent 0%, black 30%, black 70%, transparent 100%)" }}>
      <Stage rx={38} scale={1.35} perspective={1400 * u}>
        <div style={{ position: "absolute", left: width * 0.08, top: -loop, fontFamily: t.mono, fontSize: 27 * u, lineHeight: `${lineH}px`, color: t.faint, opacity: 0.42, whiteSpace: "pre", transform: `translateY(${(f * 2.2 * u) % loop}px)` }}>
          {Array.from({ length: CODE.length * 4 }, (_, i) => (
            <div key={i} style={{ paddingLeft: (i % 3) * 36 * u }}>
              <Tinted line={CODE[i % CODE.length]} />
            </div>
          ))}
        </div>
      </Stage>
      {/* A pool of dark behind the words, so they read over the code */}
      <AbsoluteFill style={{ background: `radial-gradient(45% 40% at 50% 50%, ${t.bg} 0%, transparent 100%)`, opacity: 0.85 }} />
    </AbsoluteFill>
  );
}

export function Hook() {
  const S = useScene("hook");
  const t = useTheme();
  const { wide } = useLayout();
  const every = S.word(2);
  const written = S.word(8);
  return (
    <SceneShell enter="zoom" leave="whipL" drift={0.06}>
      <CodeWall />
      <Area gap={6}>
        <Slam at={every} size={wide ? 160 : 100}>
          Every frame.
        </Slam>
        <Slam at={written} size={wide ? 160 : 100} color={t.accent}>
          Written in code.
        </Slam>
      </Area>
      <Sfx at={0} name="whoosh" volume={0.5} />
      <Sfx at={every - 1} name="k-drop_002" volume={0.7} />
      <Sfx at={written - 1} name="impact" volume={0.45} />
    </SceneShell>
  );
}
