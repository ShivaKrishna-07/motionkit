// The film's clock: which line plays in each scene and when. Lengths come from the voice (last word + tail),
// so re-recording keeps everything in sync. Add `beat: 60 / BPM, offset: firstBeat` (from analyze-music.mjs)
// once there's music, and every cut lands on the beat.
import { buildTimeline } from "../../engine/timeline.js";
import { LINES } from "./script.js";
import voice from "./vo-data.js";

export const { FPS, SCENES, SPOKEN, TOTAL_SECONDS, TOTAL_FRAMES, scene, beatFrame } = buildTimeline({
  plan: [
    { id: "title", lines: [["title", 0.4]], tail: 0.8, min: 3 },
    { id: "close", lines: [["close", 0.3]], tail: 1.6, min: 3.5 },
  ],
  voice,
  script: LINES,
  beat: null,
});
