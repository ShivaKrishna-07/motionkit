// The six platforms Prodo posts to (src/config/platforms.ts), as app-icon tiles with their real marks.
import type { CSSProperties } from "react";
import { FONT } from "../theme";
import { BRAND_PATHS } from "../../../kit/brand-paths";

export type Brand = "instagram" | "facebook" | "tiktok" | "youtube" | "linkedin" | "x";

export const BRANDS: Record<Brand, { label: string; bg: string; fg: string }> = {
  instagram: { label: "Instagram", bg: "radial-gradient(circle at 30% 107%, #fdf497 0%, #fdf497 5%, #fd5949 45%, #d6249f 60%, #285AEB 90%)", fg: "#ffffff" },
  facebook: { label: "Facebook", bg: "#1877F2", fg: "#ffffff" },
  tiktok: { label: "TikTok", bg: "#000000", fg: "#ffffff" },
  youtube: { label: "YouTube", bg: "#ffffff", fg: "#FF0000" },
  linkedin: { label: "LinkedIn", bg: "#0A66C2", fg: "#ffffff" },
  x: { label: "X", bg: "#000000", fg: "#ffffff" },
};

export const BRAND_ORDER: Brand[] = ["instagram", "facebook", "tiktok", "youtube", "linkedin", "x"];

function Glyph({ brand, size }: { brand: Brand; size: number }) {
  const fg = BRANDS[brand].fg;
  if (brand === "linkedin") {
    return <span style={{ fontFamily: FONT, fontWeight: 800, fontSize: size * 0.78, color: fg, letterSpacing: "-0.04em", lineHeight: 1 }}>in</span>;
  }
  const d = BRAND_PATHS[brand];
  if (brand === "tiktok") {
    // TikTok's mark: the note in white over its cyan and red shadows
    return (
      <svg width={size} height={size} viewBox="0 0 24 24">
        <path d={d} fill="#25F4EE" transform="translate(-0.7 -0.5)" />
        <path d={d} fill="#FE2C55" transform="translate(0.7 0.5)" />
        <path d={d} fill="#ffffff" />
      </svg>
    );
  }
  return (
    <svg width={size} height={size} viewBox="0 0 24 24">
      <path d={d} fill={fg} />
    </svg>
  );
}

/** A platform as an app icon: rounded tile, brand colour, its mark */
export function BrandTile({ brand, size = 96, style }: { brand: Brand; size?: number; style?: CSSProperties }) {
  const b = BRANDS[brand];
  return (
    <span style={{ display: "grid", placeItems: "center", width: size, height: size, borderRadius: size * 0.26, background: b.bg, boxShadow: brand === "youtube" ? "inset 0 0 0 1px rgba(21,23,28,0.08)" : undefined, flexShrink: 0, ...style }}>
      <Glyph brand={brand} size={size * 0.54} />
    </span>
  );
}
