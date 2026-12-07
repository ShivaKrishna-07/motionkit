// The film's composition: wide (16:9), for YouTube, sites and pitch decks
import { Composition, Folder } from "remotion";
import { Instant } from "./Film";
import { FPS, TOTAL_FRAMES } from "./timeline.js";

export const InstantCompositions = () => (
  <Folder name="instant">
    <Composition id="Instant" component={Instant} durationInFrames={TOTAL_FRAMES} fps={FPS} width={1920} height={1080} />
  </Folder>
);
