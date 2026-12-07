// Instant's look, taken from the app (client/src/app/globals.css): its light tokens (white, #FAFAFA cards,
// #171717 ink, #F0F0F0 muted, #E6E6E6 lines, 12 px radius), Inter, the read-tick blue #34B7F1, the call
// green and red, and the Zap logo. The app has no accent of its own (it's black and white), so the film's one
// accent is the electric blue of its login hero image. Light all the way through.
import { loadFont } from "@remotion/google-fonts/Inter";
import { DEFAULT_THEME, type Theme } from "../../kit/theme";

export const FONT = loadFont("normal", { weights: ["400", "500", "600", "700", "800", "900"], subsets: ["latin", "latin-ext"] }).fontFamily;

/** The app's light theme, for every screen in the film */
export const UI = {
  bg: "#FFFFFF",
  card: "#FAFAFA",
  ink: "#171717",
  inkSoft: "#404040",
  muted: "#F0F0F0",
  mutedInk: "#737373",
  faint: "#A3A3A3",
  line: "#E6E6E6",
  tick: "#34B7F1",
  green: "#16A34A",
  greenSoft: "#E7F6EC",
  red: "#EF4444",
  redDeep: "#DC2626",
  highlight: "#FDE047",
};

/** The film's canvas around the screens */
export const C = {
  canvas: "#F6F7F9",
  ink: "#171717",
  soft: "#5C6170",
  faint: "#9AA0AC",
  accent: "#3F5BFF",
  accentDeep: "#2D44E0",
  accentSoft: "#ECEFFF",
  sky: "#34B7F1",
  bezel: "#111214",
  /** Shadows that lift white screens off a light page */
  lift: "0 40px 90px rgba(23,23,30,0.14), 0 12px 28px rgba(23,23,30,0.08), 0 0 0 1px rgba(23,23,30,0.05)",
  liftSoft: "0 18px 40px rgba(23,23,30,0.10), 0 4px 12px rgba(23,23,30,0.06), 0 0 0 1px rgba(23,23,30,0.05)",
  phone: "0 50px 110px rgba(23,23,30,0.22), 0 14px 30px rgba(23,23,30,0.12)",
};

export const THEME: Theme = {
  ...DEFAULT_THEME,
  bg: C.canvas,
  ink: C.ink,
  soft: C.soft,
  faint: C.faint,
  line: UI.line,
  accent: C.accent,
  onAccent: "#ffffff",
  accentSoft: C.accentSoft,
  glow: [C.accent, C.sky],
  card: { bg: UI.bg, ink: UI.ink, soft: UI.mutedInk, line: UI.line, sunken: UI.muted },
  font: FONT,
  display: FONT,
  radius: 12,
  shadow: C.lift,
};
