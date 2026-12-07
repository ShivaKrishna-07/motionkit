// The Instant pitch film: the scenes on their beat-snapped timeline, the voice where the timeline puts it, the
// music (cut to the film by edit-music.mjs) as a bed well under the voice, and every sound effect through one
// quiet bus. Light all the way through.
import type { ComponentType } from "react";
import { AbsoluteFill, Audio, interpolate, Sequence, staticFile, useCurrentFrame } from "remotion";
import { ThemeProvider } from "../../kit/theme";
import { CLAMP } from "../../engine/motion";
import { FilmContext, SceneStart, Voice } from "../../engine/film";
import { BEAT, CLOSE, DROP, FPS, SCENES, SPOKEN, TOTAL_SECONDS, scene } from "./timeline.js";
import { FILM } from "./settings.js";
import { THEME } from "./theme";
import { Canvas } from "./ui";
import { Hook } from "./scenes/Hook";
import { Pain } from "./scenes/Pain";
import { Gap } from "./scenes/Gap";
import { Meet } from "./scenes/Meet";
import { Base } from "./scenes/Base";
import { CatchUp } from "./scenes/CatchUp";
import { VoiceNotes } from "./scenes/VoiceNotes";
import { Translate } from "./scenes/Translate";
import { Recap } from "./scenes/Recap";
import { Plans } from "./scenes/Plans";
import { Talk } from "./scenes/Talk";
import { Close } from "./scenes/Close";

const COMPONENTS: Record<string, ComponentType> = { hook: Hook, pain: Pain, gap: Gap, meet: Meet, base: Base, catchup: CatchUp, voice: VoiceNotes, translate: Translate, recap: Recap, plans: Plans, talk: Talk, close: Close };

const HEARD = SPOKEN.filter((l) => !l.estimated);
/** Where words are actually heard (each recording has air before and after), so the music breathes in the pauses */
const WORDS = HEARD.map((l) => ({ start: l.words[0].start - 0.12, end: l.words[l.words.length - 1].end + 0.25 }));

/** Sound effects sit under the voice: a quiet bus, and a further -9 dB while it speaks (Sfx in engine/film) */
const CONTEXT = { scene, spoken: HEARD, sfxGain: 0.26 };

/**
 * The music's level, set from measurements: the voice sits near -21.5 LUFS, the track near -10 (its intro about
 * 3 dB lower). The bed stays about 6 dB under the voice between lines and about 14 dB under it while it speaks.
 */
export function musicAt(t: number) {
  let level;
  if (t < DROP - BEAT - 0.07) level = 0.12;
  // The beat before the drop is silent, so the reveal lands out of nothing
  else if (t < DROP) level = interpolate(t, [DROP - BEAT - 0.07, DROP - BEAT - 0.02], [0.12, 0], CLAMP);
  else if (t < CLOSE) level = interpolate(t, [DROP, DROP + 0.4, DROP + 1.0], [0.26, 0.26, 0.125], CLAMP);
  else level = interpolate(t, [CLOSE, CLOSE + 0.5, TOTAL_SECONDS - 1.6, TOTAL_SECONDS - 0.1], [0.24, 0.2, 0.2, 0], CLAMP);
  const gap = Math.min(...WORDS.map((w) => (t < w.start ? w.start - t : t > w.end ? t - w.end : 0)));
  return level * interpolate(gap, [0, 0.35], [0.4, 1], CLAMP);
}

function glowAt(t: number) {
  return interpolate(t, [0, DROP - 0.5, DROP, DROP + 1.5, CLOSE, CLOSE + 1], [0.8, 0.6, 1.4, 1, 1, 1.25], CLAMP);
}

export const Instant = () => {
  const f = useCurrentFrame();
  return (
    <ThemeProvider theme={THEME}>
      <FilmContext.Provider value={CONTEXT}>
        <AbsoluteFill style={{ background: THEME.bg }}>
          <Canvas glow={glowAt(f / FPS)} />
          {SCENES.map((s) => {
            const Scene = COMPONENTS[s.id];
            return (
              <Sequence key={s.id} from={s.from} durationInFrames={s.frames} name={s.id}>
                <SceneStart.Provider value={s.start}>
                  <Scene />
                </SceneStart.Provider>
              </Sequence>
            );
          })}
          <Voice spoken={SPOKEN} folder={FILM.audio} />
          <Audio src={staticFile("instant/audio/music-edit.wav")} volume={(frame) => musicAt(frame / FPS)} />
        </AbsoluteFill>
      </FilmContext.Provider>
    </ThemeProvider>
  );
};
