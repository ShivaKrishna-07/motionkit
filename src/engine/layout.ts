// The frame a scene is drawn in, so one scene works wide (16:9), vertical (9:16) and square (1:1). Size things
// in `u`: one unit is one pixel on the short side of a 1080p frame, so `64 * u` is the same size in every format.
import { useVideoConfig } from "remotion";

export function useLayout() {
  const { width, height } = useVideoConfig();
  return {
    width,
    height,
    vertical: height > width,
    square: height === width,
    wide: width > height,
    u: Math.min(width, height) / 1080,
    cx: width / 2,
    cy: height / 2,
  };
}
