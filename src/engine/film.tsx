// What ties scenes to their film: which timeline they're on, when their voice lines and words fall, and the
// sound that plays with them (voice lines, sound effects on one bus, music ducked under the voice).
import { createContext, useContext } from "react";
import { Audio, interpolate, Sequence, staticFile } from "remotion";
import { FPS, type Line, type Scene, type Word } from "./timeline.js";
import { CLAMP } from "./motion";

/** What useScene needs from a scene: any film's timeline fits, built by the engine or by hand */
type SceneTiming = Pick<Scene, "frames"> & { lines: { id: string; start: number; end: number; words: Word[] }[] };

type Film = {
  scene: (id: string) => SceneTiming;
  /** Every voice line in film seconds, so sound effects can sit under the words */
  spoken: { start: number; end: number }[];
  /** The sound-effect bus level */
  sfxGain: number;
};

export const FilmContext = createContext<Film>({
  scene: (id) => {
    throw new Error(`useScene("${id}") needs the film wrapped in <FilmContext.Provider>`);
  },
  spoken: [],
  sfxGain: 1,
});

/** The current scene's start in film seconds (set by the film around each scene's Sequence) */
export const SceneStart = createContext<number | null>(null);

/** A scene's voice lines in scene frames: when each word starts and ends */
export function useScene(id: string) {
  const s = useContext(FilmContext).scene(id);
  const line = (lineId?: string) => {
    const l = lineId ? s.lines.find((x) => x.id === lineId) : s.lines[0];
    if (!l) throw new Error(`Scene "${id}" has no voice line${lineId ? ` "${lineId}"` : ""}`);
    return l;
  };
  return {
    frames: s.frames,
    /** Frame a word starts (index in its line), a hair early so the picture leads the ear by a frame */
    word: (i: number, lineId?: string) => Math.round(line(lineId).words[i].start * FPS) - 1,
    wordEnd: (i: number, lineId?: string) => Math.round(line(lineId).words[i].end * FPS),
    start: (lineId?: string) => Math.round(line(lineId).start * FPS),
    end: (lineId?: string) => Math.round(line(lineId).end * FPS),
    words: (lineId?: string) => line(lineId).words,
    hasLine: (lineId?: string) => (lineId ? s.lines.some((x) => x.id === lineId) : s.lines.length > 0),
  };
}

/**
 * A sound effect at a scene frame (public/sfx/<name>.wav). Transients land on the hit frame; whooshes start
 * early by their rise. Inside a film with SceneStart set, every effect goes through one bus: its gain, and a
 * further -9 dB while the voice speaks, so an effect never covers a word.
 */
export function Sfx({ at, name, volume = 1, rate = 1 }: { at: number; name: string; volume?: number; rate?: number }) {
  const { spoken, sfxGain } = useContext(FilmContext);
  const sceneStart = useContext(SceneStart);
  const from = Math.max(0, Math.round(at));
  const level = (frame: number) => {
    if (sceneStart === null) return volume;
    const t = sceneStart + (from + frame) / FPS;
    const speaking = spoken.some((l) => t > l.start - 0.08 && t < l.end + 0.08);
    return volume * sfxGain * (speaking ? 0.35 : 1);
  };
  return (
    <Sequence from={from} layout="none" name={`sfx ${name}`}>
      <Audio src={staticFile(`sfx/${name}.wav`)} volume={level} playbackRate={rate} />
    </Sequence>
  );
}

/** How far the music comes down at film time t: `under` while a line plays, back to 1 over `ramp` seconds around it */
export function duck(t: number, spoken: { start: number; end: number }[], under = 0.2, ramp = 0.3) {
  if (!spoken.length) return 1;
  const gap = Math.min(...spoken.map((l) => (t < l.start ? l.start - t : t > l.end ? t - l.end : 0)));
  return interpolate(gap, [0, ramp], [under, 1], CLAMP);
}

/**
 * The voice lines where the timeline puts them, from public/<folder>/vo-<id>.mp3. Lines still on estimated
 * timings (not recorded yet) stay silent, so a film previews before any voice is paid for.
 */
export function Voice({ spoken, folder, volume = 1 }: { spoken: Line[]; folder: string; volume?: number }) {
  return (
    <>
      {spoken
        .filter((l) => !l.estimated)
        .map((l) => (
          <Sequence key={l.id} from={Math.round(l.start * FPS)} layout="none" name={`voice ${l.id}`}>
            <Audio src={staticFile(`${folder}/vo-${l.id}.mp3`)} volume={volume} />
          </Sequence>
        ))}
    </>
  );
}
