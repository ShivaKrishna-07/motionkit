// The subject's own look. Take it from the subject, never invent it: colours from its website's CSS or logo,
// its fonts (any Google font through @remotion/google-fonts), its card style. One accent colour.
import { loadFont } from "@remotion/google-fonts/Inter";
import { DEFAULT_THEME, type Theme } from "../../kit/theme";

const FONT = loadFont("normal", { weights: ["500", "700", "800", "900"], subsets: ["latin"] }).fontFamily;

export const THEME: Theme = {
  ...DEFAULT_THEME,
  accent: "#7c5cff",
  accentSoft: "rgba(124,92,255,0.16)",
  glow: ["#5b3cff", "#ff4f8b"],
  font: FONT,
  display: FONT,
};
