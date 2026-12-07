// The film's composition: wide only, for an investor pitch on a screen
import { Composition, Folder } from "remotion";
import { Prep } from "./Film";
import { FPS, TOTAL_FRAMES } from "./timeline.js";

export const PrepCompositions = () => (
  <Folder name="prep">
    <Composition id="Prep" component={Prep} durationInFrames={TOTAL_FRAMES} fps={FPS} width={1920} height={1080} />
  </Folder>
);
