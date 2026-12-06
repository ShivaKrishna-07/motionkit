// "Write the script. The voice sets the timing.": the hook's line types itself into script.js, then this line's
// words drop onto a track at the moments they're spoken, with the playhead running over them
import type { ReactNode } from "react";
import { useCurrentFrame } from "remotion";
import { useScene, Sfx } from "../../../engine/film";
import { mix, prog, spr } from "../../../engine/motion";
import { FPS, type Word } from "../../../engine/timeline.js";
import { useLayout } from "../../../engine/layout";
import { Area, Card, Headline, SceneShell, Typewriter, useTheme } from "../../../kit";

const TYPED = '  { id: "hook", text: "What if every frame of your video…" },';
const TYPE_AT = 6;

function Editor({ width }: { width: number }) {
  const t = useTheme();
  const { u, wide } = useLayout();
  const size = (wide ? 26 : 22) * u;
  const row = (n: number, body: ReactNode) => (
    <div style={{ display: "flex", gap: 26 * u, lineHeight: 1.75 }}>
      <span style={{ color: t.faint, width: 20 * u, textAlign: "right" }}>{n}</span>
      <span style={{ whiteSpace: "pre" }}>{body}</span>
    </div>
  );
  return (
    <Card pad={0} style={{ width: width * u, overflow: "hidden" }}>
      <div style={{ display: "flex", alignItems: "center", gap: 10 * u, padding: `${14 * u}px ${22 * u}px`, borderBottom: `1px solid ${t.card.line}`, fontFamily: t.mono, fontSize: 17 * u, color: t.card.soft }}>
        <span style={{ width: 9 * u, height: 9 * u, borderRadius: 99, background: t.accent }} />
        script.js
      </div>
      <div style={{ padding: `${20 * u}px ${24 * u}px`, fontFamily: t.mono, fontSize: size, color: t.card.ink }}>
        {row(1, <>export const LINES = [</>)}
        {row(2, <Typewriter text={TYPED} at={TYPE_AT} perChar={1} style={{ color: t.accent }} />)}
        {row(3, <>];</>)}
      </div>
    </Card>
  );
}

/** The line's words placed along the scene by when they're spoken; they drop in as the playhead reaches them */
function Track({ width, words, frames, at }: { width: number; words: Word[]; frames: number; at: number }) {
  const f = useCurrentFrame();
  const t = useTheme();
  const { u } = useLayout();
  const W = width * u;
  const H = 128 * u;
  const show = prog(f, at, 12);
  return (
    <div style={{ position: "relative", width: W, height: H, opacity: show, transform: `translateY(${mix(30 * u, 0, show)}px)` }}>
      <div style={{ position: "absolute", left: 0, right: 0, top: H / 2, height: 2 * u, background: t.line }} />
      {words.map((w, i) => {
        const x = ((w.start * FPS) / frames) * W;
        const k = spr(f, Math.max(at, Math.round(w.start * FPS)), { damping: 14, stiffness: 240 });
        const top = i % 2 ? H / 2 + 12 * u : H / 2 - 56 * u;
        return (
          <span key={i} style={{ position: "absolute", left: x, top, height: 44 * u, display: "flex", alignItems: "center", padding: `0 ${14 * u}px`, borderRadius: 10 * u, background: t.card.bg, boxShadow: `inset 0 0 0 ${1.5 * u}px ${t.card.line}`, fontFamily: t.mono, fontSize: 19 * u, color: t.card.ink, whiteSpace: "nowrap", opacity: Math.min(1, k * 2), transform: `translateY(${mix(-24 * u, 0, k)}px)` }}>
            {w.word.replace(/[.,]$/, "")}
          </span>
        );
      })}
      <div style={{ position: "absolute", left: (f / frames) * W, top: 0, bottom: 0, width: 3 * u, borderRadius: 2, background: t.accent, boxShadow: `0 0 ${18 * u}px ${t.accent}` }} />
    </div>
  );
}

export function Script() {
  const S = useScene("script");
  const t = useTheme();
  const { wide } = useLayout();
  const W = wide ? 1180 : 920;
  const voiceAt = S.word(3);
  return (
    <SceneShell enter="whipL" leave="zoom">
      <Area gap={44}>
        <Headline words="Write the script." at={S.word(0)} size={wide ? 84 : 72} />
        <Editor width={W} />
        <Headline words="The voice sets the timing." at={voiceAt} size={wide ? 40 : 36} color={t.soft} weight={700} />
        <Track width={W} words={S.words()} frames={S.frames} at={voiceAt} />
      </Area>
      {[0, 7, 13, 20, 26, 33, 40, 47, 53].map((k, i) => (
        <Sfx key={k} at={TYPE_AT + k} name={`key-${(i % 6) + 1}`} volume={0.35} />
      ))}
      {S.words().map((w, i) => (
        <Sfx key={`w${i}`} at={Math.max(voiceAt, Math.round(w.start * FPS))} name="tick" volume={0.25} />
      ))}
    </SceneShell>
  );
}
