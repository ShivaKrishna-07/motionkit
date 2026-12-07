// The Prep pitch: ten scenes on their beat-snapped timeline over the paper canvas, the voice where the timeline puts
// it, the edited music (its drop on "Meet Prep", its last hit on the close) ducked under every line, and every
// sound effect through one quiet bus. Voice first, then the music, then the effects.
import type { ComponentType } from "react";
import { AbsoluteFill, Audio, interpolate, Sequence, staticFile } from "remotion";
import { CLAMP } from "../../engine/motion";
import { FilmContext, SceneStart, duck } from "../../engine/film";
import { BEAT, DROP, FPS, HIT, SCENES, SPOKEN, TOTAL_FRAMES, scene } from "./timeline.js";
import { FILM as SETTINGS } from "./settings.js";
import { RIDE } from "./voice-ride.js";
import { Paper } from "./ui";
import { Hook } from "./scenes/Hook";
import { Pain } from "./scenes/Pain";
import { Meet } from "./scenes/Meet";
import { Library } from "./scenes/Library";
import { Heatmap } from "./scenes/Heatmap";
import { Plan } from "./scenes/Plan";
import { Minute } from "./scenes/Minute";
import { Mark } from "./scenes/Mark";
import { Prof } from "./scenes/Prof";
import { Close } from "./scenes/Close";

const SCENE_COMPONENTS: Record<string, ComponentType> = { hook: Hook, pain: Pain, meet: Meet, library: Library, heatmap: Heatmap, plan: Plan, minute: Minute, mark: Mark, prof: Prof, close: Close };

/** Effects sit well under the voice: about a quarter level, and a further -9 dB while it speaks (see Sfx) */
const FILM = { scene, spoken: SPOKEN, sfxGain: 0.25 };

/**
 * The music's level at film time t, set from measurements: the voice files speak at about -23 dB, the track's
 * intro is about -19 dB and the rest about -11.5 dB. So between lines the music sits 6-7 dB under the voice (the
 * intro plays fuller to match the rest), and under every line it comes down a further 9 dB, back up over 0.3 s
 * around it: always there, never competing. The beat before the drop and the beat before the final hit breathe
 * almost to nothing, so each lands out of quiet (by contrast, not by level: the voice stays on top); after the
 * last word the music lifts, then fades to nothing by the last frame.
 */
const LAST_WORD = SPOKEN[SPOKEN.length - 1].end;
function musicAt(t: number) {
  const end = TOTAL_FRAMES / FPS;
  let level;
  if (t < DROP - BEAT) level = 0.3;
  else if (t < DROP) level = interpolate(t, [DROP - BEAT, DROP - 0.15], [0.3, 0.03], CLAMP);
  else if (t < HIT - BEAT) level = 0.12;
  else if (t < HIT) level = interpolate(t, [HIT - BEAT, HIT - 0.15], [0.12, 0.03], CLAMP);
  else level = interpolate(t, [HIT, LAST_WORD + 0.2, LAST_WORD + 0.6, end - 1.0, end - 0.05], [0.08, 0.08, 0.3, 0.28, 0], CLAMP);
  return level * duck(t, SPOKEN, 0.35, 0.3);
}

/** A voice line's clip gain at t seconds into it (see voice-ride.js) */
function rideAt(id: string, t: number) {
  const keys = RIDE[id];
  if (!keys || t <= keys[0][0] || t >= keys[keys.length - 1][0]) return 1;
  return interpolate(t, keys.map((k) => k[0]), keys.map((k) => k[1]), CLAMP);
}

export function Prep() {
  return (
    <FilmContext.Provider value={FILM}>
      <AbsoluteFill style={{ background: "#FAF8F3" }}>
        <Paper />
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
            <Audio src={staticFile(`${SETTINGS.audio}/vo-${l.id}.mp3`)} volume={(frame) => rideAt(l.id, frame / FPS)} />
          </Sequence>
        ))}
        <Audio src={staticFile(`${SETTINGS.audio}/music-edit.wav`)} volume={(frame) => musicAt(frame / FPS)} />
      </AbsoluteFill>
    </FilmContext.Provider>
  );
}
