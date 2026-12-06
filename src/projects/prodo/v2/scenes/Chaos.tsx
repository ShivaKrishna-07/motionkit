// Version 2 (light). 4–8 s. "Ideas. Designs. Captions. Videos. Posting. It never ends." Each word lands in the centre while
// the to-do list of running social media by hand piles up around it, faster and faster, until it collapses.
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { noise2D } from "@remotion/noise";
import { BarChart3, CalendarDays, Camera, Clapperboard, FileText, Hash, Images, Lightbulb, Megaphone, MessageCircle, Music, Palette, PenLine, Scaling, Send, type LucideIcon } from "lucide-react";
import { LIGHT, FONT, IN, OUT, UI } from "../../theme";
import { CLAMP, mix, prog, spr } from "../../../../engine/motion";
import { Sfx, useScene } from "../../../../engine/film";
import { Badge, IconTile } from "../../ui/kit";

type Task = { icon: LucideIcon; title: string; due: "To do" | "Due today" | "Overdue"; x: number; y: number; r: number };

// Positions around the centre word (which owns the middle band), spread so the pile fills the frame
const TASKS: Task[] = [
  { icon: Lightbulb, title: "Ideas for this week's posts", due: "To do", x: 360, y: 210, r: -4 },
  { icon: Lightbulb, title: "What do we post on Friday?", due: "To do", x: 1540, y: 860, r: 3 },
  { icon: Palette, title: "Design the summer sale banner", due: "Due today", x: 1530, y: 200, r: 4 },
  { icon: Scaling, title: "Resize it for Stories, 9:16", due: "Due today", x: 380, y: 870, r: -3 },
  { icon: PenLine, title: "Write 7 captions", due: "Due today", x: 960, y: 150, r: -2 },
  { icon: Hash, title: "Hashtags for Instagram", due: "To do", x: 960, y: 930, r: 2 },
  { icon: Clapperboard, title: "Edit the product reel", due: "Overdue", x: 250, y: 540, r: 5 },
  { icon: Music, title: "Find music for the reel", due: "To do", x: 1670, y: 540, r: -5 },
  { icon: Send, title: "Post at 6:30 PM", due: "Due today", x: 640, y: 300, r: 6 },
  { icon: MessageCircle, title: "Reply to 23 comments", due: "Overdue", x: 1290, y: 780, r: -6 },
  { icon: BarChart3, title: "Check last week's numbers", due: "Overdue", x: 1290, y: 290, r: -3 },
  { icon: Camera, title: "Shoot new product photos", due: "Overdue", x: 640, y: 790, r: 4 },
  { icon: CalendarDays, title: "Plan next week", due: "Overdue", x: 150, y: 330, r: -7 },
  { icon: Megaphone, title: "Boost the best post", due: "Overdue", x: 1780, y: 360, r: 7 },
  { icon: FileText, title: "Rewrite the ad copy", due: "Overdue", x: 170, y: 730, r: 6 },
  { icon: Images, title: "Pick photos for the carousel", due: "Overdue", x: 1760, y: 720, r: -4 },
];

export function Chaos() {
  const f = useCurrentFrame();
  const S = useScene("chaos");
  const words = S.words();
  const wordAt = words.map((_, i) => S.word(i));
  const never = wordAt[5];

  // Two cards per chore word, then the rest pour in on "It never ends"
  const spawn = TASKS.map((_, i) => (i < 10 ? wordAt[Math.floor(i / 2)] + (i % 2) * 5 : never + (i - 10) * 3));

  // The pile shakes harder as it grows, then everything is pulled into the centre
  const collapse = prog(f, S.frames - 13, 12, IN);
  const shake = interpolate(f, [never, S.frames - 14], [0, 7], CLAMP);
  const sx = noise2D("sx", f / 2.2, 0) * shake;
  const sy = noise2D("sy", f / 2.2, 5) * shake;

  // The centre word: the chore being said, or "It never ends." as one line
  const current = f < never ? Math.max(0, wordAt.filter((w) => w <= f).length - 1) : -1;

  return (
    <AbsoluteFill style={{ fontFamily: FONT, transform: `translate(${sx}px, ${sy}px)` }}>
      {TASKS.map((t, i) => {
        const at = spawn[i];
        if (f < at) return null;
        const land = spr(f, at, { damping: 15, stiffness: 170, mass: 0.8 });
        // Fly in from outside the frame, along the line from the centre through the card's spot
        const dx = t.x - 960;
        const dy = t.y - 540;
        const fromX = dx * 0.9;
        const fromY = dy * 0.9;
        const pull = collapse * collapse;
        const x = mix(t.x + fromX, t.x, land) * (1 - pull) + 960 * pull;
        const y = mix(t.y + fromY, t.y, land) * (1 - pull) + 540 * pull;
        const drift = noise2D(`d${i}`, f / 40, i) * 6;
        const Icon = t.icon;
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: x - 190,
              top: y - 46 + drift,
              width: 380,
              display: "flex",
              alignItems: "center",
              gap: 14,
              padding: "16px 18px",
              borderRadius: 16,
              background: UI.surface,
              border: `1px solid ${UI.line}`,
              boxShadow: LIGHT.lift,
              color: UI.ink,
              opacity: Math.min(1, land * 2) * (1 - collapse),
              transform: `rotate(${t.r * (2 - land)}deg) scale(${mix(0.7, 1, land) * (1 - 0.85 * pull)})`,
              filter: collapse > 0.05 ? `blur(${collapse * 10}px)` : undefined,
            }}
          >
            <IconTile icon={Icon} size={44} tone={t.due === "Overdue" ? "danger" : "primary"} />
            <div style={{ display: "flex", flexDirection: "column", gap: 6, minWidth: 0 }}>
              <span style={{ fontSize: 18, fontWeight: 700, letterSpacing: "-0.01em", whiteSpace: "nowrap" }}>{t.title}</span>
              <span>
                <Badge size={12} tone={t.due === "Overdue" ? "danger" : t.due === "Due today" ? "warn" : "neutral"}>
                  {t.due}
                </Badge>
              </span>
            </div>
          </div>
        );
      })}

      {/* The chore being said */}
      <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", pointerEvents: "none" }}>
        {current >= 0 &&
          words.slice(0, 5).map((w, i) => {
            if (i !== current && i !== current - 1) return null;
            const inT = prog(f, wordAt[i] - 1, 7, OUT);
            const outT = i < 4 ? prog(f, wordAt[i + 1] - 1, 6, IN) : prog(f, never - 1, 6, IN);
            return (
              <div
                key={i}
                style={{
                  position: "absolute",
                  fontSize: 168,
                  fontWeight: 800,
                  letterSpacing: "-0.05em",
                  color: LIGHT.ink,
                  textShadow: "0 6px 30px rgba(245,246,248,0.95)",
                  opacity: inT * (1 - outT),
                  transform: `translateY(${mix(70, 0, inT) - 90 * outT}px) scale(${mix(1.2, 1, inT)})`,
                  filter: outT + (1 - inT) > 0.03 ? `blur(${(outT + (1 - inT)) * 10}px)` : undefined,
                }}
              >
                {w.word}
              </div>
            );
          })}
        {f >= never - 1 && (
          <div style={{ position: "absolute", display: "flex", gap: "0.24em", fontSize: 150, fontWeight: 800, letterSpacing: "-0.05em", textShadow: "0 6px 30px rgba(245,246,248,0.95)", opacity: 1 - collapse, transform: `scale(${1 - collapse * 0.9})`, filter: collapse > 0.05 ? `blur(${collapse * 12}px)` : undefined }}>
            {words.slice(5).map((w, i) => {
              const t = spr(f, wordAt[5 + i] - 1, { damping: 14, stiffness: 300, mass: 0.7 });
              return (
                <span key={i} style={{ display: "inline-block", color: i === 2 ? LIGHT.danger : LIGHT.ink, opacity: Math.min(1, t * 2), transform: `scale(${mix(1.35, 1, t)})` }}>
                  {w.word}
                </span>
              );
            })}
          </div>
        )}
      </AbsoluteFill>

      <Sfx at={wordAt[0]} name="k-drop_002" volume={0.5} />
      <Sfx at={wordAt[1]} name="pop" volume={0.45} />
      <Sfx at={wordAt[2]} name="k-pluck_001" volume={0.45} />
      <Sfx at={wordAt[3]} name="k-drop_003" volume={0.5} />
      <Sfx at={wordAt[4]} name="pop" volume={0.45} />
      <Sfx at={never} name="k-bong_001" volume={0.35} />
      <Sfx at={never + 6} name="k-select_003" volume={0.25} />
      <Sfx at={never + 12} name="k-select_003" volume={0.25} />
      <Sfx at={S.frames - 26} name="swell" volume={0.45} />
      <Sfx at={S.frames - 13} name="glitch" volume={0.5} />
    </AbsoluteFill>
  );
}
