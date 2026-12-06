// The demo film: a grey world of problems, then colour floods in on the drop and Prodo takes over, with Comet
// as the proof. Voice first, a ducked music bed, and every sound effect through one quiet bus.
import type { ComponentType } from "react";
import { AbsoluteFill, Audio, interpolate, Sequence, useCurrentFrame } from "remotion";
import { BEAT, DROP, FPS, SCENES, scene } from "./timeline.js";
import { Backdrop, LightBackdrop } from "../ui/Backdrop";
import { CLAMP } from "../../../engine/motion";
import { FilmContext, SceneStart } from "../../../engine/film";
import { OUT } from "../theme";
import { Blank } from "./scenes/Blank";
import { Agency, Generic, Time } from "./scenes/Problems";
import { Meet } from "./scenes/Meet";
import { Learns } from "./scenes/Learns";
import { Week } from "./scenes/Week";
import { Copy } from "./scenes/Copy";
import { Facts, Smart } from "./scenes/Proof";
import { CometWall } from "./scenes/CometWall";
import { Close } from "../v2/scenes/Close";
import { asset } from "../asset";

const SCENE_COMPONENTS: Record<string, ComponentType> = { blank: Blank, time: Time, agency: Agency, generic: Generic, meet: Meet, learns: Learns, week: Week, copy: Copy, facts: Facts, smart: Smart, comet: CometWall, close: Close };

const SPOKEN = SCENES.flatMap((s) => s.lines.map((l) => ({ id: l.id, start: s.start + l.start, end: s.start + l.end })));
const FILM = { scene, spoken: SPOKEN, sfxGain: 0.22 };

/** The music's level: the quiet intro carries the problems, one silent beat, then the beat bed well under the voice */
function musicAt(t: number) {
  const comet = scene("comet");
  const close = scene("close").start;
  let level;
  if (t < DROP - BEAT) level = 1;
  else if (t < DROP) level = 0;
  else if (t < comet.start) level = interpolate(t, [DROP, DROP + 0.8, DROP + 1.4], [0.5, 0.5, 0.3], CLAMP);
  else if (t < close) level = interpolate(t, [comet.start, comet.start + 4.6, comet.start + 5.2], [0.3, 0.3, 0.45], CLAMP);
  else level = 0.5;
  const gap = Math.min(...SPOKEN.map((l) => (t < l.start ? l.start - t : t > l.end ? t - l.end : 0)));
  return level * interpolate(gap, [0, 0.3], [0.2, 1], CLAMP);
}

export function DemoFilm() {
  const f = useCurrentFrame();
  const t = f / FPS;
  // The colour flood: the light world opens from the centre on the drop
  const flood = interpolate(t, [DROP, DROP + 0.7], [0, 1], { ...CLAMP, easing: OUT });
  return (
    <FilmContext.Provider value={FILM}>
      <AbsoluteFill style={{ background: "#111216" }}>
        {flood < 1 && (
          <AbsoluteFill style={{ filter: "grayscale(1) brightness(0.8)" }}>
            <Backdrop glow={0.4} />
          </AbsoluteFill>
        )}
        {flood > 0 && (
          <AbsoluteFill style={{ clipPath: `circle(${flood * 120}% at 50% 50%)` }}>
            <LightBackdrop glow={interpolate(t, [DROP, DROP + 1.2, DROP + 3], [1.3, 1, 0.8], CLAMP)} />
          </AbsoluteFill>
        )}
        {SCENES.map((s) => {
          const Component = SCENE_COMPONENTS[s.id];
          return (
            <Sequence key={s.id} from={s.from} durationInFrames={s.frames} name={s.id}>
              <SceneStart.Provider value={s.start}>
                <Component />
              </SceneStart.Provider>
            </Sequence>
          );
        })}
        {SPOKEN.map((l) => (
          <Sequence key={l.id} from={Math.round(l.start * FPS)} layout="none" name={`voice ${l.id}`}>
            <Audio src={asset(`audio/demo/vo-${l.id}.mp3`)} volume={1} />
          </Sequence>
        ))}
        <Audio src={asset("audio/demo/music-edit.wav")} volume={(frame) => musicAt(frame / FPS)} />
      </AbsoluteFill>
    </FilmContext.Provider>
  );
}
