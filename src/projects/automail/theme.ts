// Auto Mail's look, from the app (frontend/src/app/globals.css): its light theme (white, near-black ink, neutral
// greys), Google blue #1A73E8 as the one accent, inverted black buttons, Inter, small uppercase labels, and the six
// category colours (frontend/src/utils/category.ts) in their light-mode tints. The film's canvas is a cool off-white.
import { loadFont } from "@remotion/google-fonts/Inter";
import { DEFAULT_THEME, type Theme } from "../../kit/theme";

export const FONT = loadFont("normal", { weights: ["400", "500", "600", "700", "800", "900"], subsets: ["latin"] }).fontFamily;

export const UI = {
  canvas: "#f6f8fb",
  surface: "#ffffff",
  sidebar: "#fafafa",
  sunken: "#f5f5f5",
  ink: "#0a0a0a",
  ink2: "#262626",
  muted: "#737373",
  faint: "#a3a3a3",
  line: "#e5e5e5",
  lineSoft: "#efefef",
  primary: "#1a73e8",
  primaryInk: "#174ea6",
  primarySoft: "#e8f0fe",
  success: "#188038",
  successSoft: "#e6f4ea",
  danger: "#d93025",
  dangerSoft: "#fce8e6",
  warn: "#b06000",
  warnSoft: "#fef7e0",
  highlight: "#fde68a",
};

export type Cat = "Job" | "Finance" | "Newsletter" | "Professional" | "Personal" | "Notification";
/** The category colours, light mode: text, tint and a solid for dots and icons */
export const CAT: Record<Cat, { fg: string; bg: string; solid: string }> = {
  Job: { fg: "#c2410c", bg: "#ffedd5", solid: "#f97316" },
  Finance: { fg: "#7e22ce", bg: "#f3e8ff", solid: "#a855f7" },
  Newsletter: { fg: "#be185d", bg: "#fce7f3", solid: "#ec4899" },
  Professional: { fg: "#1d4ed8", bg: "#dbeafe", solid: "#3b82f6" },
  Personal: { fg: "#15803d", bg: "#dcfce7", solid: "#22c55e" },
  Notification: { fg: "#a16207", bg: "#fef9c3", solid: "#eab308" },
};

export const SHADOW = {
  /** Lifts a white card off the light canvas */
  lift: "0 40px 90px rgba(15,23,42,0.13), 0 12px 28px rgba(15,23,42,0.07), 0 0 0 1px rgba(15,23,42,0.05)",
  soft: "0 18px 40px rgba(15,23,42,0.09), 0 4px 12px rgba(15,23,42,0.05), 0 0 0 1px rgba(15,23,42,0.05)",
  card: "0 6px 16px rgba(15,23,42,0.06), 0 1px 3px rgba(15,23,42,0.05), 0 0 0 1px rgba(15,23,42,0.05)",
};

export const THEME: Theme = {
  ...DEFAULT_THEME,
  dark: false,
  bg: UI.canvas,
  ink: UI.ink,
  soft: UI.muted,
  faint: UI.faint,
  line: UI.line,
  accent: UI.primary,
  onAccent: "#ffffff",
  accentSoft: UI.primarySoft,
  glow: ["#a8c7fa", "#d2e3fc"],
  card: { bg: UI.surface, ink: UI.ink, soft: UI.muted, line: UI.line, sunken: UI.sunken },
  font: FONT,
  display: FONT,
  radius: 14,
  shadow: SHADOW.lift,
};
