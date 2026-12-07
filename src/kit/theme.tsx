// A project's look in one object: the canvas, the cards that float on it, one accent, two lights and the
// fonts. Every kit component reads it, so a new brand is a new theme, not new components. Set it once in the
// project's theme.ts and pass it to <Film theme={…}>.
import { createContext, useContext, type ReactNode } from "react";
import { loadFont } from "@remotion/google-fonts/PlusJakartaSans";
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

// Plus Jakarta Sans stops at 800, so a 900 in a component draws as 800
const JAKARTA = loadFont("normal", { weights: ["400", "500", "600", "700", "800"], subsets: ["latin"] }).fontFamily;
const MONO = loadMono("normal", { weights: ["500", "700"], subsets: ["latin"] }).fontFamily;

/**
 * The house look, for any film whose subject has no look of its own: Prodo's light palette. A soft grey page,
 * white cards lifted by a three-layer shadow, near-black ink, one deep blue accent, Plus Jakarta Sans, and two
 * faint lights (the accent's light tint and Prodo's coral). Clean and calm, so the subject's content carries it.
 */
export const DEFAULT_THEME: Theme = {
  dark: false,
  bg: "#f5f6f8",
  ink: "#15171c",
  soft: "#555b69",
  faint: "#8a909c",
  line: "#e2e5eb",
  accent: "#2f45c5",
  onAccent: "#ffffff",
  accentSoft: "#edf0fc",
  glow: ["#7b8cf5", "#ff7a59"],
  card: { bg: "#ffffff", ink: "#15171c", soft: "#555b69", line: "#e2e5eb", sunken: "#f5f6f8" },
  font: JAKARTA,
  display: JAKARTA,
  mono: MONO,
  radius: 16,
  shadow: "0 40px 90px rgba(21,23,28,0.14), 0 12px 28px rgba(21,23,28,0.08), 0 0 0 1px rgba(21,23,28,0.05)",
};

const ThemeContext = createContext<Theme>(DEFAULT_THEME);

export const ThemeProvider = ({ theme, children }: { theme: Theme; children: ReactNode }) => <ThemeContext.Provider value={theme}>{children}</ThemeContext.Provider>;

export const useTheme = () => useContext(ThemeContext);
