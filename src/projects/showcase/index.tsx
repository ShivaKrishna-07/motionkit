// The showcase in every format it claims: wide, vertical (with captions) and square
import { Composition, Folder } from "remotion";
import { ShowcaseFilm } from "./Film";
import { FPS, TOTAL_FRAMES } from "./timeline.js";

export const ShowcaseCompositions = () => (
  <Folder name="showcase">
    <Composition id="Showcase" component={ShowcaseFilm} durationInFrames={TOTAL_FRAMES} fps={FPS} width={1920} height={1080} defaultProps={{ captions: false }} />
    <Composition id="Showcase-Vertical" component={ShowcaseFilm} durationInFrames={TOTAL_FRAMES} fps={FPS} width={1080} height={1920} defaultProps={{ captions: true }} />
    <Composition id="Showcase-Square" component={ShowcaseFilm} durationInFrames={TOTAL_FRAMES} fps={FPS} width={1080} height={1080} defaultProps={{ captions: false }} />
  </Folder>
);
