// The showcase: six scenes on a 120 BPM grid, the light rising into the close
import { interpolate } from "remotion";
import { CLAMP } from "../../engine/motion";
import { Film } from "../../kit/Film";
import { FILM } from "./settings.js";
import { THEME } from "./theme";
import * as timeline from "./timeline.js";
import { Hook } from "./scenes/Hook";
import { Script } from "./scenes/Script";
import { Beat } from "./scenes/Beat";
import { Product } from "./scenes/Product";
import { Formats } from "./scenes/Formats";
import { Close } from "./scenes/Close";

const SCENES = { hook: Hook, script: Script, beat: Beat, product: Product, formats: Formats, close: Close };

const close = timeline.scene("close").start;
const glow = (t: number) => interpolate(t, [0, 1.2, close - 0.3, close, close + 1.5], [0.4, 0.85, 0.75, 1.3, 0.9], CLAMP);

export const ShowcaseFilm = ({ captions = false }: { captions?: boolean }) => (
  <Film timeline={timeline} scenes={SCENES} theme={THEME} audio={FILM.audio} music={FILM.music} captions={captions} glow={glow} sfxGain={0.5} />
);
