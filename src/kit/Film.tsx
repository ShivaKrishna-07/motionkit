// A whole film from its parts: the theme, the backdrop, every scene on its Sequence (with SceneStart set, so
// sound effects mix under the voice), the recorded voice lines, music ducked under the voice, and captions.
// A project's Film.tsx is then a few lines: its timeline, its scenes and its theme.
import type { ComponentType, ReactNode } from "react";
import { AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame } from "remotion";
import { duck, FilmContext, SceneStart, Voice } from "../engine/film";
import { FPS, type Timeline } from "../engine/timeline.js";
import { CaptionsShown } from "./Area";
import { Backdrop } from "./Backdrop";
import { Captions } from "./Captions";
import { ThemeProvider, type Theme } from "./theme";

export function Film({
  timeline,
  scenes,
  theme,
  audio,
  music = null,
  musicLevel,
  sfxGain = 0.6,
  captions = false,
  glow,
  backdrop,
}: {
  timeline: Timeline;
  /** One component per scene id in the timeline */
  scenes: Record<string, ComponentType>;
  theme: Theme;
  /** The film's sound folder under public/ (voice lines are vo-<id>.mp3 there) */
  audio: string;
  /** A music file under public/, or null for none */
  music?: string | null;
  /** The music's level at film second t, before it ducks under the voice (default 0.5, fading out over the last 1.5 s) */
  musicLevel?: (t: number) => number;
  /** The sound-effect bus level */
  sfxGain?: number;
  captions?: boolean;
  /** The backdrop's light at film second t (default 1) */
  glow?: (t: number) => number;
  /** Your own canvas instead of the kit's Backdrop */
  backdrop?: ReactNode;
}) {
  const f = useCurrentFrame();
  const { SCENES, SPOKEN, TOTAL_SECONDS } = timeline;
  const missing = SCENES.filter((s) => !scenes[s.id]).map((s) => s.id);
  if (missing.length) throw new Error(`No scene component for: ${missing.join(", ")}`);
  // Only recorded lines make sound; estimated ones are silent previews
  const heard = SPOKEN.filter((l) => !l.estimated);
  const level = musicLevel ?? ((t: number) => 0.5 * Math.min(1, Math.max(0, (TOTAL_SECONDS - t) / 1.5)));
  return (
    <ThemeProvider theme={theme}>
      <FilmContext.Provider value={{ scene: timeline.scene, spoken: heard, sfxGain }}>
        <CaptionsShown.Provider value={captions}>
        <AbsoluteFill style={{ background: theme.bg }}>
          {backdrop ?? <Backdrop glow={glow ? glow(f / FPS) : 1} />}
          {SCENES.map((s) => {
            const Scene = scenes[s.id];
            return (
              <Sequence key={s.id} from={s.from} durationInFrames={s.frames} name={s.id}>
                <SceneStart.Provider value={s.start}>
                  <Scene />
                </SceneStart.Provider>
              </Sequence>
            );
          })}
          {captions && <Captions spoken={SPOKEN} />}
          <Voice spoken={SPOKEN} folder={audio} />
          {music && <Audio src={staticFile(music)} volume={(frame) => level(frame / FPS) * duck(frame / FPS, heard)} />}
        </AbsoluteFill>
        </CaptionsShown.Provider>
      </FilmContext.Provider>
    </ThemeProvider>
  );
}
