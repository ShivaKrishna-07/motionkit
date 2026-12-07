// "In every group chat, someone gets left behind." The crew sits in a row; on "left" Sofía drops out of it,
// greys out, and the others close the gap without her. Then the whole picture folds into one ink dot and the
// music goes quiet for a beat, so the reveal lands out of nothing.
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { SceneShell } from "../../../kit/SceneShell";
import { CLAMP, css, enter, IN, mix, prog, spr } from "../../../engine/motion";
import { Sfx, useScene } from "../../../engine/film";
import { C, FONT, UI } from "../theme";
import { Avatar, CREW } from "../ui";

const SIZE = 150;
const STEP = 190;

export function Gap() {
  const f = useCurrentFrame();
  const S = useScene("gap");
  const words = S.words();
  const someoneAt = S.word(4);
  const leftAt = S.word(6);
  const fold = prog(f, S.frames - 22, 14, IN);
  const close = spr(f, leftAt + 4, { damping: 16, stiffness: 150 });
  const drop = spr(f, leftAt, { damping: 20, stiffness: 120 });
  const others = CREW.filter((w) => w !== "sofia");
  const camY = interpolate(f, [leftAt + 20, S.frames - 22], [0, -40], CLAMP);

  return (
    <SceneShell enter="zoom" leave="none" inFrames={12} drift={0.03}>
      <AbsoluteFill style={{ fontFamily: FONT }}>
        <AbsoluteFill style={{ transform: `translateY(${camY}px) scale(${1 - fold})`, transformOrigin: "50% 50%", opacity: 1 - prog(f, S.frames - 12, 4) }}>
          {/* The line, each word rising as it's said; "left behind" goes grey */}
          <div style={{ position: "absolute", left: 0, right: 0, top: 180, display: "flex", flexDirection: "column", alignItems: "center", gap: 6 }}>
            {[words.slice(0, 4), words.slice(4)].map((line, li) => (
              <div key={li} style={{ display: "flex", columnGap: "0.24em", fontSize: li ? 96 : 76, fontWeight: li ? 800 : 700, letterSpacing: "-0.045em", color: li ? C.ink : C.soft }}>
                {line.map((w, i) => {
                  const k = li * 4 + i;
                  const grey = k >= 6 ? prog(f, leftAt + 4, 16) : 0;
                  return (
                    <span key={i} style={{ display: "inline-block", ...css(enter(f, S.word(k), { y: 34, dur: 13 })), color: grey ? `rgba(154,160,172,${0.4 + 0.6 * grey})` : undefined }}>
                      {w.word}
                    </span>
                  );
                })}
              </div>
            ))}
          </div>

          {/* The group: a white bar that shrinks when one of them falls out */}
          <div style={{ position: "absolute", left: 960 - mix(600, 505, close), top: 520, width: mix(1200, 1010, close), height: 230, borderRadius: 130, background: UI.bg, boxShadow: C.lift, opacity: prog(f, 0, 10), transform: `scale(${mix(0.94, 1, prog(f, 0, 14))})` }}>
            <span style={{ position: "absolute", left: 60, top: -46, fontSize: 24, fontWeight: 700, color: C.soft }}>Weekend Crew</span>
          </div>
          {others.map((w, i) => {
            const slot = CREW.indexOf(w);
            const x = mix(410 + slot * STEP, 505 + i * STEP, close);
            const t = spr(f, 2 + slot * 3, { damping: 12, stiffness: 220 });
            const dim = interpolate(f, [someoneAt, someoneAt + 8, leftAt, leftAt + 10], [1, 0.45, 0.45, 1], CLAMP);
            return <Avatar key={w} who={w} size={SIZE} style={{ position: "absolute", left: x, top: 560, opacity: Math.min(1, t * 2) * dim, transform: `scale(${t})` }} />;
          })}
          {(() => {
            const t = spr(f, 2 + 2 * 3, { damping: 12, stiffness: 220 });
            const spot = interpolate(f, [someoneAt, someoneAt + 8], [0, 1], CLAMP);
            return (
              <div style={{ position: "absolute", left: 410 + 2 * STEP, top: 560 + drop * 300, transform: `scale(${t * mix(1, 0.82, drop)}) rotate(${drop * 10}deg)`, opacity: Math.min(1, t * 2) * mix(1, 0.55, drop), filter: `grayscale(${drop})` }}>
                <div style={{ position: "absolute", inset: -14, borderRadius: 999, border: `4px solid ${C.accent}`, opacity: spot * (1 - drop) }} />
                <Avatar who="sofia" size={SIZE} />
              </div>
            );
          })()}
        </AbsoluteFill>

        {/* What's left: one ink dot at the centre, which the next scene turns into the logo */}
        <div style={{ position: "absolute", left: 960 - 22, top: 540 - 22, width: 44, height: 44, borderRadius: 14, background: UI.ink, opacity: prog(f, S.frames - 12, 4), transform: `scale(${mix(0.4, 1, prog(f, S.frames - 12, 8))})` }} />

        {[0, 1, 2, 3, 4, 5].map((i) => (
          <Sfx key={i} at={2 + i * 3} name="pop" volume={0.35} rate={1 + i * 0.05} />
        ))}
        <Sfx at={someoneAt} name="k-select_003" volume={0.4} />
        <Sfx at={leftAt} name="k-minimize_004" volume={0.9} />
        <Sfx at={leftAt + 6} name="k-drop_003" volume={0.6} />
        <Sfx at={S.frames - 80} name="riser" volume={0.12} rate={1.25} />
        <Sfx at={S.frames - 22} name="swoosh" volume={0.22} />
      </AbsoluteFill>
    </SceneShell>
  );
}
