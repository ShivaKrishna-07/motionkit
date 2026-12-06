// The film: its timeline, one component per scene, its theme and its sound
import { Film } from "../../kit/Film";
import { FILM } from "./settings.js";
import { THEME } from "./theme";
import * as timeline from "./timeline.js";
import { Title } from "./scenes/Title";
import { Close } from "./scenes/Close";

const SCENES = { title: Title, close: Close };

export const Template = ({ captions = false }: { captions?: boolean }) => <Film timeline={timeline} scenes={SCENES} theme={THEME} audio={FILM.audio} music={FILM.music} captions={captions} />;
