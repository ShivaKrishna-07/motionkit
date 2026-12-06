// motionkit's look: a near-black canvas, dark editor-like cards, one acid-lime accent, blue and cyan light.
// Space Grotesk for headlines, Inter for interface text, JetBrains Mono for code.
import { loadFont as loadGrotesk } from "@remotion/google-fonts/SpaceGrotesk";
import { loadFont as loadInter } from "@remotion/google-fonts/Inter";
import { loadFont as loadMono } from "@remotion/google-fonts/JetBrainsMono";
import type { Theme } from "../../kit/theme";

const DISPLAY = loadGrotesk("normal", { weights: ["500", "700"], subsets: ["latin"] }).fontFamily;
const FONT = loadInter("normal", { weights: ["500", "600", "700", "800", "900"], subsets: ["latin"] }).fontFamily;
const MONO = loadMono("normal", { weights: ["500", "700"], subsets: ["latin"] }).fontFamily;

export const THEME: Theme = {
  dark: true,
  bg: "#06070a",
  ink: "#f3f5f8",
  soft: "#a9b0bf",
  faint: "#5f6676",
  line: "rgba(255,255,255,0.10)",
  accent: "#c3ff3d",
  onAccent: "#0a0c0f",
  accentSoft: "rgba(195,255,61,0.13)",
  glow: ["#3a2cff", "#00b7ff"],
  card: { bg: "#111318", ink: "#eef1f6", soft: "#8e96a6", line: "rgba(255,255,255,0.08)", sunken: "#0b0d11" },
  font: FONT,
  display: DISPLAY,
  mono: MONO,
  radius: 18,
  shadow: "0 40px 90px rgba(0,0,0,0.55), 0 10px 26px rgba(0,0,0,0.35), 0 0 0 1px rgba(255,255,255,0.07)",
};
