// The film's look. It starts as the house look (light, Prodo's palette; see kit/theme.tsx), which is right for a
// subject with no look of its own. When the subject has one, take it from the subject, never invent it: colours
// from its website's CSS or logo, its fonts (any Google font through @remotion/google-fonts), its card style, and a
// light or dark canvas as the subject itself is. One accent colour; the two lights (glow) are soft tints near it.
import { DEFAULT_THEME, type Theme } from "../../kit/theme";

export const THEME: Theme = { ...DEFAULT_THEME };
