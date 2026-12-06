// Word-by-word captions from the voice timings, the way social videos show them: a few words at a time, the
// word being said in the accent with a small pop. Most people watch social video muted, so vertical films
// should usually have them. Place it once in the film (not in a scene): it reads film time.
import { useCurrentFrame } from "remotion";
import { mix, spr } from "../engine/motion";
import { FPS, type Line, type Word } from "../engine/timeline.js";
import { useLayout } from "../engine/layout";
import { captionRoom } from "./Area";
import { useTheme } from "./theme";

/** A line's words in groups of up to `max`, breaking early after punctuation */
function groups(words: Word[], max: number) {
  const out: Word[][] = [];
  let cur: Word[] = [];
  for (const w of words) {
    cur.push(w);
    if (cur.length >= max || /[.,!?;:…]$/.test(w.word)) {
      out.push(cur);
      cur = [];
    }
  }
  if (cur.length) out.push(cur);
  return out;
}

export function Captions({ spoken, max = 3, y, size = 64 }: { spoken: Line[]; max?: number; /** Centre line as a share of the height (default: the middle of the room <Area> leaves) */ y?: number; size?: number }) {
  const f = useCurrentFrame();
  const t = useTheme();
  const { height, vertical, u } = useLayout();
  const now = f / FPS;
  const all = spoken.flatMap((l) => groups(l.words, max).map((g, i, list) => ({ words: g, start: g[0].start, end: (list[i + 1]?.[0].start ?? g[g.length - 1].end + 0.35) - 0.02 })));
  const g = all.find((x) => now >= x.start - 0.05 && now < x.end);
  if (!g) return null;
  const k = spr(f, Math.round(g.start * FPS) - 1, { damping: 15, stiffness: 260 });
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: height * (y ?? 1 - captionRoom(vertical) * (vertical ? 0.62 : 0.5)), transform: `translateY(-50%) scale(${mix(0.86, 1, k)})`, opacity: Math.min(1, k * 2), display: "flex", justifyContent: "center", flexWrap: "wrap", columnGap: "0.24em", padding: `0 ${60 * u}px`, fontFamily: t.display, fontSize: size * u, fontWeight: 900, letterSpacing: "-0.03em", lineHeight: 1.08, textTransform: "uppercase", zIndex: 100 }}>
      {g.words.map((w, i) => {
        const on = now >= w.start - 0.03;
        const current = on && (i === g.words.length - 1 || now < g.words[i + 1].start);
        const pop = current ? spr(f, Math.round(w.start * FPS) - 1, { damping: 12, stiffness: 320 }) : 1;
        return (
          <span key={i} style={{ display: "inline-block", color: current ? t.accent : "#ffffff", opacity: on ? 1 : 0.55, transform: `scale(${current ? mix(1.18, 1.06, pop) : 1})`, WebkitTextStroke: `${10 * u}px rgba(0,0,0,0.85)`, paintOrder: "stroke fill", textShadow: `0 ${6 * u}px ${24 * u}px rgba(0,0,0,0.5)` }}>
            {w.word}
          </span>
        );
      })}
    </div>
  );
}
