// The film's compositions: wide for YouTube and sites, vertical (with captions) for Reels, TikTok and Shorts
import { Composition, Folder } from "remotion";
import { Template } from "./Film";
import { FPS, TOTAL_FRAMES } from "./timeline.js";

export const TemplateCompositions = () => (
  <Folder name="template">
    <Composition id="Template" component={Template} durationInFrames={TOTAL_FRAMES} fps={FPS} width={1920} height={1080} defaultProps={{ captions: false }} />
    <Composition id="Template-Vertical" component={Template} durationInFrames={TOTAL_FRAMES} fps={FPS} width={1080} height={1920} defaultProps={{ captions: true }} />
  </Folder>
);
