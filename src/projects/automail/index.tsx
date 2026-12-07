// The film's composition: wide, for the pitch (YouTube, decks and sites)
import { Composition, Folder } from "remotion";
import { Automail } from "./Film";
import { FPS, TOTAL_FRAMES } from "./timeline.js";

export const AutomailCompositions = () => (
  <Folder name="automail">
    <Composition id="Automail" component={Automail} durationInFrames={TOTAL_FRAMES} fps={FPS} width={1920} height={1080} />
  </Folder>
);
