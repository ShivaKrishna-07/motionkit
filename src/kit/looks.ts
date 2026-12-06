// Colour looks for footage and photos, graded live (CSS filters, a tint, lifted blacks and a vignette), so a look
// can be tried in Studio and changed per scene. They carry the same names as `node scripts/footage.mjs --look`,
// which bakes a look into the file instead (stronger tools, nothing to compute at render time).
export type LookName = "none" | "clean" | "punchy" | "warm" | "cool" | "film" | "moody" | "mono";

export type Look = {
  filter: string;
  /** A colour laid over in soft light: warms or cools without touching contrast */
  tint?: string;
  /** The darkest colour allowed: blacks are lifted to it, for a filmic fade */
  lift?: string;
  /** Edge darkening, 0 to 1 */
  vignette?: number;
};

export const LOOKS: Record<LookName, Look> = {
  none: { filter: "none" },
  clean: { filter: "contrast(1.04) saturate(1.06)" },
  punchy: { filter: "contrast(1.12) saturate(1.28)" },
  warm: { filter: "contrast(1.05) saturate(1.1)", tint: "rgba(255, 140, 40, 0.16)" },
  cool: { filter: "contrast(1.06) saturate(0.98)", tint: "rgba(40, 130, 255, 0.16)" },
  film: { filter: "contrast(0.96) saturate(0.86) sepia(0.08)", lift: "rgb(26, 22, 34)", vignette: 0.35 },
  moody: { filter: "contrast(1.14) saturate(0.82) brightness(0.94)", vignette: 0.55 },
  mono: { filter: "grayscale(1) contrast(1.12)" },
};
