// A project's look in one object: the canvas, the cards that float on it, one accent, two lights and the
// fonts. Every kit component reads it, so a new brand is a new theme, not new components. Set it once in the
// project's theme.ts and pass it to <Film theme={…}>.
import { createContext, useContext, type ReactNode } from "react";
import { loadFont } from "@remotion/google-fonts/Inter";
import { loadFont as loadMono } from "@remotion/google-fonts/JetBrainsMono";

export type Theme = {
  /** A dark canvas (light text) or a light one */
  dark: boolean;
  /** The canvas */
  bg: string;
  /** Text on the canvas: main, secondary, faint */
  ink: string;
  soft: string;
  faint: string;
  /** Hairlines on the canvas */
  line: string;
  /** The one accent colour, the text that sits on it, and a soft tint of it */
  accent: string;
  onAccent: string;
  accentSoft: string;
  /** The two lights that drift across the canvas */
  glow: [string, string];
  /** Cards and product screens floating on the canvas (often light, even on a dark canvas) */
  card: { bg: string; ink: string; soft: string; line: string; sunken: string };
  /** Fonts (font-family values from @remotion/google-fonts loadFont) */
  font: string;
  display: string;
  mono: string;
  radius: number;
  /** The shadow that lifts a card off the canvas */
  shadow: string;
};

const INTER = loadFont("normal", { weights: ["400", "500", "600", "700", "800", "900"], subsets: ["latin"] }).fontFamily;
const MONO = loadMono("normal", { weights: ["500", "700"], subsets: ["latin"] }).fontFamily;

/** Used when a film sets no theme: a dark canvas, light cards and a violet accent */
export const DEFAULT_THEME: Theme = {
  dark: true,
  bg: "#08090d",
  ink: "#f4f5f8",
  soft: "#b6bbc8",
  faint: "#6d7383",
  line: "rgba(255,255,255,0.12)",
  accent: "#7c5cff",
  onAccent: "#ffffff",
  accentSoft: "rgba(124,92,255,0.16)",
  glow: ["#5b3cff", "#ff4f8b"],
  card: { bg: "#ffffff", ink: "#14161b", soft: "#5a6070", line: "#e3e6ec", sunken: "#f3f4f7" },
  font: INTER,
  display: INTER,
  mono: MONO,
  radius: 18,
  shadow: "0 40px 90px rgba(0,0,0,0.45), 0 10px 26px rgba(0,0,0,0.3), 0 0 0 1px rgba(255,255,255,0.06)",
};

const ThemeContext = createContext<Theme>(DEFAULT_THEME);

export const ThemeProvider = ({ theme, children }: { theme: Theme; children: ReactNode }) => <ThemeContext.Provider value={theme}>{children}</ThemeContext.Provider>;

export const useTheme = () => useContext(ThemeContext);
