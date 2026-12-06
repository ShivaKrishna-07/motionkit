// 3.8–12.7 s. The three problems, swiped like reels, all in grey: "No time to fill it." (a clock spinning out of
// control), "Agencies cost a fortune." (a monthly retainer), "And AI tools? The same generic posts as everyone
// else." (one bland template, copied until it fills the screen). Then everything falls into the coral dot.
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { BEAT, FPS } from "../timeline.js";
import { FONT, GREY, IN, MARK, OUT } from "../../theme";
import { CLAMP, mix, prog, spr } from "../../../../engine/motion";
import { Sfx, useScene } from "../../../../engine/film";
import { Reel } from "../reel";

const BIG = { fontFamily: FONT, fontWeight: 800, letterSpacing: "-0.05em", color: GREY.ink, lineHeight: 1 } as const;

export function Time() {
  const f = useCurrentFrame();
  const S = useScene("time");
  const slam = spr(f, S.word(0), { damping: 13, stiffness: 300, mass: 0.7 });
  return (
    <Reel frames={S.frames}>
      <AbsoluteFill style={{ alignItems: "center", justifyContent: "center" }}>
        {/* A clock running away */}
        <svg width={760} height={760} viewBox="-100 -100 200 200" style={{ position: "absolute", opacity: 0.35 }}>
          <circle r={92} fill="none" stroke={GREY.soft} strokeWidth={2} />
          {Array.from({ length: 12 }, (_, i) => (
            <line key={i} x1={0} y1={-84} x2={0} y2={-76} stroke={GREY.soft} strokeWidth={2.5} transform={`rotate(${i * 30})`} />
          ))}
          <line x1={0} y1={0} x2={0} y2={-70} stroke={GREY.ink} strokeWidth={2.5} strokeLinecap="round" transform={`rotate(${f * 38})`} />
          <line x1={0} y1={0} x2={0} y2={-46} stroke={GREY.ink} strokeWidth={4} strokeLinecap="round" transform={`rotate(${f * 3.2})`} />
        </svg>
        <div style={{ ...BIG, fontSize: 230, opacity: Math.min(1, slam * 2), transform: `scale(${mix(1.3, 1, slam)})` }}>No time.</div>
        <div style={{ ...BIG, fontSize: 54, fontWeight: 700, color: GREY.soft, marginTop: 24, opacity: prog(f, S.word(2), 6) }}>to fill it.</div>
      </AbsoluteFill>
      <Sfx at={0} name="whip" volume={0.5} />
      <Sfx at={S.word(0)} name="k-drop_002" volume={0.6} />
    </Reel>
  );
}

export function Agency() {
  const f = useCurrentFrame();
  const S = useScene("agency");
  const fortune = S.word(3);
  const invoice = spr(f, 4, { damping: 18, stiffness: 140 });
  const stamp = spr(f, fortune, { damping: 11, stiffness: 320, mass: 0.6 });
  return (
    <Reel frames={S.frames}>
      <AbsoluteFill style={{ fontFamily: FONT }}>
        <div style={{ position: "absolute", left: 150, top: 340, display: "flex", flexDirection: "column", gap: 6 }}>
          <span style={{ ...BIG, fontSize: 128, opacity: prog(f, S.word(0), 6) }}>Agencies cost</span>
          <span style={{ ...BIG, fontSize: 128, opacity: prog(f, S.word(2), 6) }}>a fortune.</span>
        </div>
        {/* The monthly retainer */}
        <div style={{ position: "absolute", left: 1180, top: 190, width: 560, padding: 40, borderRadius: 14, background: "#f2f3f5", color: "#2b2f38", boxShadow: "0 40px 80px rgba(0,0,0,0.55)", transform: `translateX(${mix(400, 0, invoice)}px) rotate(${mix(10, 4, invoice)}deg)`, opacity: Math.min(1, invoice * 2), filter: "grayscale(1)" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline" }}>
            <span style={{ fontSize: 34, fontWeight: 800, letterSpacing: "-0.02em" }}>INVOICE</span>
            <span style={{ fontSize: 16, color: "#8a909c" }}>Monthly retainer</span>
          </div>
          <div style={{ marginTop: 26, display: "flex", flexDirection: "column", gap: 16 }}>
            {["Content calendar", "Design and video", "Posting and reporting", "Account management"].map((r) => (
              <div key={r} style={{ display: "flex", justifyContent: "space-between", fontSize: 20, borderBottom: "1px solid #d5d9e0", paddingBottom: 12 }}>
                <span>{r}</span>
                <span style={{ letterSpacing: "0.2em", color: "#555b69" }}>$ ••••</span>
              </div>
            ))}
          </div>
          <div style={{ marginTop: 22, display: "flex", justifyContent: "space-between", fontSize: 26, fontWeight: 800 }}>
            <span>Total</span>
            <span style={{ letterSpacing: "0.12em" }}>$ ••,•••</span>
          </div>
          <div style={{ position: "absolute", right: 30, bottom: 96, padding: "10px 20px", border: "5px solid #2b2f38", borderRadius: 10, fontSize: 30, fontWeight: 800, letterSpacing: "0.08em", transform: `rotate(-12deg) scale(${mix(2.2, 1, Math.min(1, stamp))})`, opacity: Math.min(1, stamp * 3) }}>EVERY MONTH</div>
        </div>
      </AbsoluteFill>
      <Sfx at={0} name="whip" volume={0.5} />
      <Sfx at={4} name="page-turn" volume={0.7} />
      <Sfx at={fortune} name="impact" volume={0.35} />
    </Reel>
  );
}

/** One bland template, the kind every tool makes */
function Template({ scale = 1 }: { scale?: number }) {
  return (
    <div style={{ width: 200 * scale, height: 250 * scale, borderRadius: 14 * scale, background: "#d9dce1", padding: 16 * scale, display: "flex", flexDirection: "column", justifyContent: "space-between", fontFamily: FONT, color: "#3a3e46", boxShadow: "0 10px 24px rgba(0,0,0,0.35)" }}>
      <span style={{ fontSize: 22 * scale, fontWeight: 800, letterSpacing: "-0.02em", lineHeight: 1 }}>NEW ARRIVALS</span>
      <svg width={168 * scale} height={70 * scale} viewBox="0 0 168 70">
        <path d="M8 52 Q10 30 34 28 L70 22 Q86 20 96 32 L132 42 Q160 46 160 58 L160 62 L8 62 Z" fill="#a9aeb7" />
        <rect x={8} y={60} width={152} height={6} rx={3} fill="#8c919b" />
      </svg>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <span style={{ fontSize: 14 * scale, fontWeight: 800, padding: `${4 * scale}px ${10 * scale}px`, borderRadius: 99, background: "#b9bec6" }}>20% OFF</span>
        <span style={{ fontSize: 12 * scale, fontWeight: 700 }}>Shop now →</span>
      </div>
    </div>
  );
}

export function Generic() {
  const f = useCurrentFrame();
  const S = useScene("generic");
  const toolsAt = S.word(1);
  const sameAt = S.word(3);
  const genericAt = S.word(5);
  const everyoneAt = S.word(8);
  const lastBeat = S.frames - Math.round(BEAT * FPS);
  // Copies fill the frame, then the whole sea of sameness falls into one coral dot on the silent beat
  const zoomOut = prog(f, everyoneAt - 2, 16, OUT);
  const fall = prog(f, lastBeat - 6, 10, IN);
  const dot = prog(f, lastBeat, 6);
  const pulse = interpolate(f, [S.frames - 6, S.frames], [1, 1.6], CLAMP);
  const cols = 9;
  const rows = 5;

  return (
    <Reel frames={S.frames} leave={false}>
      <AbsoluteFill style={{ fontFamily: FONT, opacity: 1 - fall, transform: `scale(${1 - fall * 0.95})`, filter: fall > 0.02 ? `blur(${fall * 14}px)` : undefined }}>
        <div style={{ position: "absolute", left: 0, right: 0, top: 120, display: "flex", justifyContent: "center", ...BIG, fontSize: 110, opacity: prog(f, toolsAt, 6) * (1 - zoomOut) }}>AI tools?</div>
        <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", transform: `scale(${mix(1, 0.52, zoomOut)})` }}>
          <div style={{ display: "grid", gridTemplateColumns: `repeat(${cols}, 200px)`, gap: 22, marginTop: 120 }}>
            {Array.from({ length: cols * rows }, (_, i) => {
              const r = Math.floor(i / cols);
              const c = i % cols;
              // The first row's middle five appear one by one on "the same"; the rest flood in on "everyone"
              const inner = r === 2 && c >= 2 && c <= 6;
              const at = inner ? sameAt + (c - 2) * 2 : everyoneAt + ((r * 7 + c * 3) % 10);
              const t = spr(f, at, { damping: 16, stiffness: 260 });
              return (
                <div key={i} style={{ opacity: Math.min(1, t * 2), transform: `scale(${mix(0.6, 1, t)})` }}>
                  <Template />
                </div>
              );
            })}
          </div>
        </AbsoluteFill>
        {/* The stamp */}
        <div style={{ position: "absolute", left: "50%", top: "52%", padding: "14px 34px", border: "8px solid #eef0f3", borderRadius: 14, ...BIG, fontSize: 96, letterSpacing: "0.06em", background: "rgba(17,18,22,0.55)", transform: `translate(-50%, -50%) rotate(-9deg) scale(${mix(2.4, 1, Math.min(1, spr(f, genericAt, { damping: 11, stiffness: 300, mass: 0.6 })))})`, opacity: Math.min(1, prog(f, genericAt, 3) * 3) }}>GENERIC</div>
      </AbsoluteFill>

      {/* The first colour in the film: the dot Prodo's logo grows from */}
      {dot > 0 && (
        <AbsoluteFill style={{ alignItems: "center", justifyContent: "center" }}>
          <div style={{ width: 30, height: 30, borderRadius: 999, background: MARK.accent, boxShadow: `0 0 ${40 * pulse}px ${12 * pulse}px rgba(255,122,89,0.55)`, transform: `scale(${dot * pulse})` }} />
        </AbsoluteFill>
      )}

      <Sfx at={0} name="whip" volume={0.5} />
      {[0, 1, 2, 3, 4].map((i) => (
        <Sfx key={i} at={sameAt + i * 2} name="k-select_003" volume={0.4} />
      ))}
      <Sfx at={genericAt} name="impact" volume={0.4} />
      <Sfx at={everyoneAt} name="glitch" volume={0.5} />
      <Sfx at={lastBeat - 6} name="swell" volume={0.5} />
    </Reel>
  );
}
