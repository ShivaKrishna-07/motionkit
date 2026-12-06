// Version 2: light, shorter, autopilot first. The scenes on their beat-snapped timeline, the voice where the
// timeline puts it, the edited music ducked under the voice, and every sound effect through one quiet bus.
import type { ComponentType } from "react";
import { AbsoluteFill, Audio, interpolate, Sequence, useCurrentFrame } from "remotion";
import { BEAT, DROP, FPS, SCENES, TOTAL_FRAMES, scene } from "./timeline.js";
import { LightBackdrop } from "../ui/Backdrop";
import { CLAMP } from "../../../engine/motion";
import { FilmContext, SceneStart } from "../../../engine/film";
import { Intro } from "./scenes/Intro";
import { Meet } from "./scenes/Meet";
import { Website } from "./scenes/Website";
import { Scan } from "./scenes/Scan";
import { Styles } from "./scenes/Styles";
import { Agents } from "./scenes/Agents";
import { Week } from "./scenes/Week";
import { Post } from "./scenes/Post";
import { Facts } from "./scenes/Facts";
import { Real } from "./scenes/Real";
import { Learn } from "./scenes/Learn";
import { Budget } from "./scenes/Budget";
import { Close } from "./scenes/Close";
import { asset } from "../asset";

const SCENE_COMPONENTS: Record<string, ComponentType> = { intro: Intro, meet: Meet, website: Website, scan: Scan, styles: Styles, agents: Agents, week: Week, post: Post, facts: Facts, real: Real, learn: Learn, budget: Budget, close: Close };

/** Every spoken line in film seconds */
const SPOKEN = SCENES.flatMap((s) => s.lines.map((l) => ({ id: l.id, start: s.start + l.start, end: s.start + l.end })));

/**
 * Sound effects sit well under the voice: half level everywhere, and a further -8 dB while it speaks
 * (see Sfx in motion.tsx). Voice first, then the music bed, then the effects.
 */
const FILM = { scene, spoken: SPOKEN, sfxGain: 0.22 };

function glowAt(t: number) {
  const k = (id: string) => scene(id).start;
  return interpolate(t, [0, DROP - 1.5, DROP - 0.05, DROP, DROP + 1.4, k("website"), k("close"), k("close") + 1], [0.55, 0.5, 0.25, 1.2, 0.85, 0.75, 1.1, 0.85], CLAMP);
}

/** The music's level, set from measurements: the voice speaks at about -22 dB, the file's intro is about -26 dB, the rest -14 to -12 dB */
function musicAt(t: number) {
  const real = scene("real");
  const close = scene("close").start;
  const end = TOTAL_FRAMES / FPS;
  let level;
  // The opening has no voice, so the music carries it
  if (t < DROP - BEAT) level = 1;
  // The beat before the drop is silent, so the logo's hit lands out of nothing
  else if (t < DROP) level = 0;
  // After the drop the music stays a bed under the story, well below the voice
  else if (t < real.start) level = interpolate(t, [DROP, DROP + 0.8, DROP + 1.4], [0.5, 0.5, 0.3], CLAMP);
  else if (t < real.start + real.length) level = interpolate(t, [real.start, real.start + 2.6, real.start + 3.2], [0.3, 0.3, 0.42], CLAMP);
  else if (t < close) level = 0.3;
  else level = interpolate(t, [close, close + 0.8, end - 2.2, end - 0.2], [0.5, 0.35, 0.32, 0], CLAMP);
  // Duck under the voice: -14 dB while it speaks, back up over 0.3 s around it
  const gap = Math.min(...SPOKEN.map((l) => (t < l.start ? l.start - t : t > l.end ? t - l.end : 0)));
  return level * interpolate(gap, [0, 0.3], [0.2, 1], CLAMP);
}

export function FilmV2() {
  const f = useCurrentFrame();
  return (
    <FilmContext.Provider value={FILM}>
      <AbsoluteFill style={{ background: "#f5f6f8" }}>
        <LightBackdrop glow={glowAt(f / FPS)} />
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
            <Audio src={asset(`audio/v2/vo-${l.id}.mp3`)} volume={1} />
          </Sequence>
        ))}
        <Audio src={asset("audio/v2/music-edit.wav")} volume={(frame) => musicAt(frame / FPS)} />
      </AbsoluteFill>
    </FilmContext.Provider>
  );
}
