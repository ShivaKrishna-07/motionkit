// The showcase's clock: one voice line per scene, every cut on a 120 BPM grid (ready for music at that tempo)
import { buildTimeline } from "../../engine/timeline.js";
import { LINES } from "./script.js";
import voice from "./vo-data.js";

export const BPM = 120;
export const BEAT = 60 / BPM;

export const { FPS, SCENES, SPOKEN, TOTAL_SECONDS, TOTAL_FRAMES, scene, beatFrame } = buildTimeline({
  plan: [
    { id: "hook", lines: [["hook", 0.3]], tail: 0.5, min: 4.5 },
    { id: "script", lines: [["script", 0.3]], tail: 1.2, min: 4.5 },
    { id: "beat", lines: [["beat", 0.2]], tail: 0.8, min: 5 },
    { id: "product", lines: [["product", 0.3]], tail: 2.2, min: 6 },
    { id: "formats", lines: [["formats", 0.3]], tail: 1.6, min: 4.5 },
    { id: "close", lines: [["close", 0.6]], tail: 2.6, min: 5 },
  ],
  voice,
  script: LINES,
  beat: BEAT,
});
