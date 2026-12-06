// Prodo's films, as they were made for its launch: version 1 (dark), version 2 (light, autopilot first), the
// demo film and the landing site's link preview. See README.md beside this file.
import { Composition, Folder, Still } from "remotion";
import { Film } from "./Film";
import { FPS, TOTAL_FRAMES } from "./timeline.js";
import { FilmV2 } from "./v2/Film";
import { TOTAL_FRAMES as TOTAL_FRAMES_V2 } from "./v2/timeline.js";
import { DemoFilm } from "./demo/Film";
import { TOTAL_FRAMES as TOTAL_FRAMES_DEMO } from "./demo/timeline.js";
import { OgCard } from "./og/OgCard";

export const ProdoCompositions = () => (
  <Folder name="prodo">
    <Composition id="ProdoLaunch" component={Film} durationInFrames={TOTAL_FRAMES} fps={FPS} width={1920} height={1080} />
    <Composition id="ProdoLaunchV2" component={FilmV2} durationInFrames={TOTAL_FRAMES_V2} fps={FPS} width={1920} height={1080} />
    <Composition id="ProdoDemo" component={DemoFilm} durationInFrames={TOTAL_FRAMES_DEMO} fps={FPS} width={1920} height={1080} />
    <Still id="ProdoOgCard" component={OgCard} width={1200} height={630} />
  </Folder>
);
