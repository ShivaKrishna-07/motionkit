// Prodo's look, taken from the app: the ob-* tokens in src/styles/globals.css, the logo in
// src/components/kit/Logo.tsx and Plus Jakarta Sans. The film is dark (like the login page's brand panel)
// with the app's light UI floating in it.
import { loadFont } from "@remotion/google-fonts/PlusJakartaSans";
import { loadFont as loadFraunces } from "@remotion/google-fonts/Fraunces";
import { loadFont as loadMono } from "@remotion/google-fonts/JetBrainsMono";
import { loadFont as loadPoppins } from "@remotion/google-fonts/Poppins";

export const FONT = loadFont("normal", { weights: ["400", "500", "600", "700", "800"], subsets: ["latin"] }).fontFamily;
/** Royal Gypsy's own heading font (their brand kit), shown when Prodo reads their brand */
export const SERIF = loadFraunces("normal", { weights: ["600"], subsets: ["latin"] }).fontFamily;
export const MONO = loadMono("normal", { weights: ["500"], subsets: ["latin"] }).fontFamily;

/** The app's light theme: every UI card in the film */
export const UI = {
  bg: "#f5f6f8",
  surface: "#ffffff",
  sunken: "#f5f6f8",
  ink: "#15171c",
  inkSoft: "#2b2f38",
  muted: "#555b69",
  faint: "#8a909c",
  line: "#e2e5eb",
  lineStrong: "#b9bec9",
  primary: "#2f45c5",
  primaryInk: "#1f2f94",
  primarySoft: "#edf0fc",
  success: "#1b6e45",
  successSoft: "#e7f4ec",
  warn: "#9a4708",
  warnSoft: "#fdf1e6",
  danger: "#b42318",
  dangerSoft: "#fef0ef",
};

/** The dark canvas around the UI (the app's dark tokens and the login brand panel) */
export const DARK = {
  bg: "#07080c",
  panel: "#0f1115",
  ink: "#f2f3f7",
  soft: "#c9cdd6",
  faint: "#737a88",
  /** The dark theme's primary: the one accent on dark */
  accent: "#8d9cf7",
  glow: "#2f45c5",
};

/** The logo's tile, ink and coral dot */
export const MARK = {
  p: "M10 25V7h7a6 6 0 0 1 0 12h-7",
  stroke: 3.5,
  dot: { cx: 23.5, cy: 23.5, r: 2.25 },
  tile: "#15171c",
  ink: "#ffffff",
  accent: "#ff7a59",
};

/** Royal Gypsy's brand kit, as Prodo's Visual Identity Analyst found it */
export const RG = {
  palette: ["#81a2d0", "#a39161", "#b74737", "#f5a623", "#b8daf2", "#004082"],
};

// The engine's eases, so Prodo's scenes and the kit move alike
export { DECEL, GLIDE, IN, OUT } from "../../engine/motion";

export const SHADOW = {
  float: "0 50px 120px rgba(0,0,0,0.55), 0 12px 30px rgba(0,0,0,0.35), 0 0 0 1px rgba(255,255,255,0.06)",
  card: "0 12px 32px rgba(21,23,28,0.12), 0 2px 6px rgba(21,23,28,0.06)",
  soft: "0 1px 3px rgba(21,23,28,0.06), 0 1px 2px rgba(21,23,28,0.04)",
};

/** Version 2's canvas: the app's light theme all the way through, with one accent (the primary blue) */
export const LIGHT = {
  bg: "#f5f6f8",
  ink: "#15171c",
  soft: "#555b69",
  faint: "#8a909c",
  accent: "#2f45c5",
  accentSoft: "#edf0fc",
  line: "#e2e5eb",
  danger: "#b42318",
  /** Shadows that lift white cards off a light page */
  lift: "0 40px 90px rgba(21,23,28,0.14), 0 12px 28px rgba(21,23,28,0.08), 0 0 0 1px rgba(21,23,28,0.05)",
  liftSoft: "0 18px 40px rgba(21,23,28,0.10), 0 4px 12px rgba(21,23,28,0.06), 0 0 0 1px rgba(21,23,28,0.05)",
};

/** Comet's heading font (its brand kit), shown when Prodo reads its style in the demo film */
export const POPPINS = loadPoppins("normal", { weights: ["700"], subsets: ["latin"] }).fontFamily;

/** The demo film's grey "problem" world, before Prodo arrives */
export const GREY = { bg: "#111216", panel: "#1b1d22", ink: "#eef0f3", soft: "#a3a8b2", faint: "#6b707b" };
