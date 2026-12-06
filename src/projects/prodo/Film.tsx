// The whole film: the backdrop, the fourteen scenes on the beat-snapped timeline, the voice-over lines
// where the timeline puts them, and the edited music mixed under the voice.
import type { ComponentType } from "react";
import { AbsoluteFill, Audio, interpolate, Sequence, useCurrentFrame } from "remotion";
import { BEAT, DROP, FPS, SCENES, TOTAL_FRAMES, scene } from "./timeline.js";
import { Backdrop } from "./ui/Backdrop";
import { CLAMP } from "../../engine/motion";
import { FilmContext } from "../../engine/film";
import { Hook } from "./scenes/Hook";
import { Chaos } from "./scenes/Chaos";
import { What } from "./scenes/What";
import { Meet } from "./scenes/Meet";
import { Website } from "./scenes/Website";
import { Research } from "./scenes/Research";
import { Bible } from "./scenes/Bible";
import { Agents } from "./scenes/Agents";
import { Create } from "./scenes/Create";
import { Facts } from "./scenes/Facts";
import { Real } from "./scenes/Real";
import { Publish } from "./scenes/Publish";
import { Learn } from "./scenes/Learn";
import { Close } from "./scenes/Close";
import { asset } from "./asset";

const SCENE_COMPONENTS: Record<string, ComponentType> = { hook: Hook, chaos: Chaos, what: What, meet: Meet, website: Website, research: Research, bible: Bible, agents: Agents, create: Create, facts: Facts, real: Real, publish: Publish, learn: Learn, close: Close };

type Scene = { id: string; start: number; from: number; frames: number; lines: { id: string; start: number; end: number }[] };
const scenes = SCENES as Scene[];

/** Every spoken line in film seconds */
const SPOKEN = scenes.flatMap((s) => s.lines.map((l) => ({ id: l.id, start: s.start + l.start, end: s.start + l.end })));

/** How bright the backdrop's light is through the story */
function glowAt(t: number) {
  const k = (id: string) => scene(id).start;
  return interpolate(
    t,
    [0, k("chaos"), k("what"), DROP - 0.05, DROP, DROP + 1.2, k("website"), k("real"), k("publish"), k("close"), k("close") + 1, k("close") + 6],
    [0.3, 0.45, 0.32, 0.1, 1.25, 0.85, 0.7, 0.6, 0.7, 1.1, 0.85, 0.8],
    CLAMP
  );
}

/** The music's level: the story's shape, ducked under every spoken line */
function musicAt(t: number) {
  const what = scene("what").start;
  const real = scene("real");
  const close = scene("close").start;
  const end = TOTAL_FRAMES / FPS;
  // Levels set from measurements: the voice speaks at about -22 dB; the file's intro is about -26 dB and the
  // rest -14 to -12 dB. So between lines the music sits near the voice, and under it about 11 dB lower.
  let level;
  if (t < what) level = 1;
  else if (t < DROP - BEAT) level = interpolate(t, [what, DROP - BEAT], [0.85, 0.3], CLAMP);
  // The beat before the drop is silent, so the logo's hit lands out of nothing
  else if (t < DROP) level = 0;
  // The drop plays big for a moment, then settles under the story
  else if (t < real.start) level = interpolate(t, [DROP, DROP + 1.4, DROP + 2], [0.62, 0.62, 0.42], CLAMP);
  // The showcase lifts the music once its line is said
  else if (t < real.start + real.length) level = interpolate(t, [real.start, real.start + 2.6, real.start + 3.2], [0.42, 0.42, 0.6], CLAMP);
  else if (t < close) level = 0.42;
  else level = interpolate(t, [close, close + 0.8, end - 2.2, end - 0.2], [0.75, 0.5, 0.45, 0], CLAMP);
  // Duck under the voice: -11 dB while it speaks, back up over 0.25 s around it
  const gap = Math.min(...SPOKEN.map((l) => (t < l.start ? l.start - t : t > l.end ? t - l.end : 0)));
  const duck = interpolate(gap, [0, 0.25], [0.28, 1], CLAMP);
  return level * duck;
}

/** Version 1 plays its sound effects at their own levels (no bus) */
const FILM = { scene, spoken: [], sfxGain: 1 };

export function Film() {
  const f = useCurrentFrame();
  return (
    <FilmContext.Provider value={FILM}>
    <AbsoluteFill style={{ background: "#000" }}>
      <Backdrop glow={glowAt(f / FPS)} />
      {scenes.map((s) => {
        const Component = SCENE_COMPONENTS[s.id];
        return (
          <Sequence key={s.id} from={s.from} durationInFrames={s.frames} name={s.id}>
            <Component />
          </Sequence>
        );
      })}
      {SPOKEN.map((l) => (
        <Sequence key={l.id} from={Math.round(l.start * FPS)} layout="none" name={`voice ${l.id}`}>
          <Audio src={asset(`audio/vo-${l.id}.mp3`)} volume={1} />
        </Sequence>
      ))}
      <Audio src={asset("audio/music-edit.wav")} volume={(frame) => musicAt(frame / FPS)} />
    </AbsoluteFill>
    </FilmContext.Provider>
  );
}
