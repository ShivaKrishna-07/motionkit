// Prep's look, taken from the app: monochrome (white cards, black ink, #ECECEC borders, #666 muted), Inter, the
// card shadow from its Tailwind config, rounded cards and black pill badges. The canvas is warm paper, and the one
// accent is a highlighter yellow swept behind the words that matter, the way a student marks a page. The heat
// scale (yellow → orange → red) is only for how often a topic is asked.
import { loadFont as loadInter } from "@remotion/google-fonts/Inter";
import { loadFont as loadCaveat } from "@remotion/google-fonts/Caveat";
import { DEFAULT_THEME, type Theme } from "../../kit/theme";

const INTER = loadInter("normal", { weights: ["400", "500", "600", "700", "800", "900"], subsets: ["latin"] }).fontFamily;
const CAVEAT = loadCaveat("normal", { weights: ["500", "700"], subsets: ["latin"] }).fontFamily;

export const P = {
  /** The canvas: warm paper, and its faint ruled lines */
  paper: "#FAF8F3",
  rule: "rgba(40,48,70,0.05)",
  /** Prep's own tokens */
  card: "#FFFFFF",
  sunken: "#F8F8F8",
  ink: "#0A0A0A",
  muted: "#666666",
  faint: "#9A9A9A",
  line: "#ECECEC",
  shadow: "0 3px 10px rgba(0,0,0,0.2)",
  /** A softer lift for big cards, so a full screen doesn't look heavy */
  lift: "0 30px 70px rgba(20,20,20,0.13), 0 8px 20px rgba(20,20,20,0.08), 0 0 0 1px rgba(0,0,0,0.05)",
  radius: 14,
  /** The highlighter */
  yellow: "#FFD84D",
  yellowSoft: "#FFF3C4",
  /** An examiner's red pen and a student's blue one */
  red: "#D7262B",
  blue: "#1F3A93",
  /** How often a topic is asked: cold to hot */
  heat: ["#FFF1BF", "#FFE07A", "#FFC93D", "#FFA235", "#F7712E", "#E8452C"],
  font: INTER,
  hand: CAVEAT,
};

/** Heat colour for a topic asked n times in 8 papers */
export const heatOf = (n: number) => P.heat[Math.max(0, Math.min(P.heat.length - 1, n - 2))];

export const THEME: Theme = {
  ...DEFAULT_THEME,
  bg: P.paper,
  ink: P.ink,
  soft: P.muted,
  faint: P.faint,
  line: P.line,
  accent: P.ink,
  onAccent: "#ffffff",
  accentSoft: P.yellowSoft,
  glow: [P.yellow, "#ffffff"],
  card: { bg: P.card, ink: P.ink, soft: P.muted, line: P.line, sunken: P.sunken },
  font: INTER,
  display: INTER,
  radius: P.radius,
  shadow: P.lift,
};
