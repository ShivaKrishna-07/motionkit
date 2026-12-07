// The film: the light canvas, every scene on its beat-snapped Sequence, the Kokoro voice, the edited music
// (fuller in the gaps, ducked under every word, one silent beat before the drop) and the sound effects on one
// quiet bus. Voice first, then music, then effects.
import type { ComponentType } from "react";
import { AbsoluteFill, Audio, interpolate, Sequence, staticFile, useCurrentFrame } from "remotion";
import { CLAMP } from "../../engine/motion";
import { FilmContext, SceneStart, Voice } from "../../engine/film";
import { ThemeProvider } from "../../kit/theme";
import { FILM } from "./settings.js";
import { THEME } from "./theme";
import { BEAT, CLOSE, DROP, FPS, SCENES, SPOKEN, TOTAL_SECONDS, scene } from "./timeline.js";
import { Backdrop } from "./ui";
import { Hook } from "./scenes/Hook";
import { Pain } from "./scenes/Pain";
import { Meet } from "./scenes/Meet";
import { Sort } from "./scenes/Sort";
import { Brief } from "./scenes/Brief";
import { Ask } from "./scenes/Ask";
import { Promise as PromiseScene } from "./scenes/Promise";
import { Jobs } from "./scenes/Jobs";
import { Money } from "./scenes/Money";
import { Clean } from "./scenes/Clean";
import { Trust } from "./scenes/Trust";
import { Close } from "./scenes/Close";

const SCENE_COMPONENTS: Record<string, ComponentType> = { hook: Hook, pain: Pain, meet: Meet, sort: Sort, brief: Brief, ask: Ask, promise: PromiseScene, jobs: Jobs, money: Money, clean: Clean, trust: Trust, close: Close };

/** Only recorded lines make sound */
const HEARD = SPOKEN.filter((l) => !l.estimated);
const CONTEXT = { scene, spoken: HEARD, sfxGain: 0.22 };

/**
 * The music's level before ducking: a low bed under the story (about 7 dB under the voice in the gaps, so the
 * pauses between lines never swell), fuller at the drop and the close where nothing is said
 */
function musicAt(t: number) {
  let level;
  if (t < DROP - BEAT) level = 0.3;
  // One silent beat, so the logo lands out of nothing
  else if (t < DROP) level = 0;
  else if (t < CLOSE) level = interpolate(t, [DROP, DROP + 1.4, DROP + 2.4], [0.36, 0.36, 0.17], CLAMP);
  else level = interpolate(t, [CLOSE, CLOSE + 0.8, TOTAL_SECONDS - 0.5, TOTAL_SECONDS], [0.3, 0.26, 0.26, 0], CLAMP);
  // Under the voice: down to half, back up over 0.3 s around each line (a gentle dip, so the bed doesn't pump)
  const gap = Math.min(...HEARD.map((l) => (t < l.start ? l.start - t : t > l.end ? t - l.end : 0)));
  return level * interpolate(gap, [0, 0.3], [0.5, 1], CLAMP);
}

function glowAt(t: number) {
  return interpolate(t, [0, DROP - 0.6, DROP, DROP + 1.5, CLOSE, CLOSE + 1], [0.6, 0.45, 1.2, 0.85, 0.85, 1.1], CLAMP);
}

export const Automail = () => {
  const f = useCurrentFrame();
  return (
    <ThemeProvider theme={THEME}>
      <FilmContext.Provider value={CONTEXT}>
        <AbsoluteFill style={{ background: THEME.bg }}>
          <Backdrop glow={glowAt(f / FPS)} />
          {SCENES.map((s) => {
            const Scene = SCENE_COMPONENTS[s.id];
            return (
              <Sequence key={s.id} from={s.from} durationInFrames={s.frames} name={s.id}>
                <SceneStart.Provider value={s.start}>
                  <Scene />
                </SceneStart.Provider>
              </Sequence>
            );
          })}
          <Voice spoken={SPOKEN} folder={FILM.audio} />
          {FILM.music && <Audio src={staticFile(`${FILM.audio}/music-edit.wav`)} volume={(frame) => musicAt(frame / FPS)} />}
        </AbsoluteFill>
      </FilmContext.Provider>
    </ThemeProvider>
  );
};
