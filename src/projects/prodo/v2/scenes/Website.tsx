// Version 2 (light). 15.9–19.7 s. "Start with your website. That's all it needs." The app's first onboarding screen
// (modules/onboarding/steps/website): the address is typed, Continue is clicked, the scan starts.
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { ArrowRight, Loader2 } from "lucide-react";
import { FONT, GLIDE, IN, LIGHT, OUT, UI } from "../../theme";
import { BlurX, CLAMP, mix, prog, Stage, typed } from "../../../../engine/motion";
import { Sfx, useScene } from "../../../../engine/film";
import { AppWindow, Button, ClickRing, Cursor } from "../../ui/kit";

const URL_TEXT = "royal-gypsy.com";
const W = 1300;
const H = 760;
/** The Continue button's centre inside the page (laid out below in fixed positions) */
const BTN = { x: 947, y: 356 };

export function Website() {
  const f = useCurrentFrame();
  const S = useScene("website");
  const typeAt = S.word(3) + 2;
  const perChar = 2;
  const typedEnd = typeAt + URL_TEXT.length * perChar;
  const moveAt = typedEnd - 2;
  const pressAt = moveAt + 16;

  const arrive = prog(f, 0, 13, OUT);
  const leave = prog(f, S.frames - 14, 14, IN);
  const focus = prog(f, typeAt - 6, 6);
  const text = typed(URL_TEXT, f, typeAt, perChar);
  const caret = f >= typeAt - 6 && f < pressAt && Math.floor(f / 8) % 2 === 0;

  // Cursor: in from the lower right on an arc, no overshoot, then a press
  const m = prog(f, moveAt, 16, GLIDE);
  const cx = mix(1220, BTN.x + 10, m) + Math.sin(m * Math.PI) * -40;
  const cy = mix(690, BTN.y + 8, m) + Math.sin(m * Math.PI) * 30;
  const press = interpolate(f, [pressAt, pressAt + 3, pressAt + 8], [0, 1, 0], CLAMP);
  const busy = f >= pressAt + 2;
  const status = prog(f, pressAt + 8, 12);

  const camScale = interpolate(f, [0, typeAt, typedEnd + 4, S.frames], [0.94, 1.0, 1.08, 1.12], CLAMP) * mix(1, 2.6, leave * leave);

  return (
    <AbsoluteFill style={{ fontFamily: FONT, opacity: 1 - leave }}>
      <BlurX amount={(1 - arrive) * 90} style={{ transform: `translateX(${2300 * (1 - arrive) ** 2}px)` }}>
        <Stage rx={interpolate(f, [0, S.frames], [10, 3])} ry={interpolate(f, [0, S.frames], [-12, -3])} scale={camScale} y={interpolate(f, [0, S.frames], [20, -10])}>
          <div style={{ position: "absolute", left: (1920 - W) / 2, top: (1080 - H) / 2, filter: leave > 0.02 ? `blur(${leave * 12}px)` : undefined }}>
            <AppWindow width={W} height={H} shadow={LIGHT.lift}>
              <div style={{ position: "absolute", inset: 0 }}>
                <span style={{ position: "absolute", left: 240, top: 62, fontSize: 17, fontWeight: 700, letterSpacing: "0.06em", color: UI.primary }}>SET UP PRODO</span>
                <span style={{ position: "absolute", left: 240, top: 92, fontSize: 48, fontWeight: 800, letterSpacing: "-0.03em" }}>What's your website?</span>
                <span style={{ position: "absolute", left: 240, top: 166, width: 820, fontSize: 21, lineHeight: 1.45, color: UI.muted }}>
                  We'll read it and fill in your products, photos, prices, logo and social profiles for you. You just check them.
                </span>
                <div style={{ position: "absolute", left: 240, top: 262, width: 820, height: 196, background: UI.surface, border: `1px solid ${UI.line}`, borderRadius: 16, boxShadow: "0 1px 3px rgba(21,23,28,0.06)" }} />
                <span style={{ position: "absolute", left: 268, top: 290, fontSize: 17, fontWeight: 700 }}>Website</span>
                <div
                  style={{
                    position: "absolute",
                    left: 268,
                    top: 326,
                    width: 582,
                    height: 60,
                    borderRadius: 12,
                    border: `1.5px solid ${focus > 0.5 ? UI.primary : UI.lineStrong}`,
                    boxShadow: `0 0 0 ${4 * focus}px rgba(47,69,197,0.18)`,
                    display: "flex",
                    alignItems: "center",
                    padding: "0 18px",
                    fontSize: 22,
                    color: text ? UI.ink : UI.faint,
                    background: "#fff",
                  }}
                >
                  {text ? `https://${text}` : "https://yourshop.com"}
                  {caret && <span style={{ width: 2, height: 28, background: UI.ink, marginLeft: 2 }} />}
                </div>
                <div style={{ position: "absolute", left: 862, top: 326, width: 170, height: 60, transform: `scale(${1 - press * 0.04})` }}>
                  <Button icon={busy ? Loader2 : undefined} iconRight={busy ? undefined : ArrowRight} spin={busy ? (f - pressAt) * 14 : undefined} style={{ width: "100%", height: "100%", fontSize: 18, borderRadius: 12 }}>
                    Continue
                  </Button>
                </div>
                <span style={{ position: "absolute", left: 268, top: 402, fontSize: 15, color: UI.muted }}>Your shop, booking page or company site.</span>
                <span style={{ position: "absolute", left: 240, top: 484, fontSize: 15, color: UI.muted }}>
                  No website yet? <b style={{ color: UI.primary }}>Continue without one</b>
                </span>
                {/* The scan starts in the background */}
                <div style={{ position: "absolute", left: 240, top: 530, display: "flex", alignItems: "center", gap: 10, fontSize: 19, fontWeight: 700, color: UI.primary, opacity: status, transform: `translateY(${mix(14, 0, status)}px)` }}>
                  <Loader2 size={20} strokeWidth={2.6} style={{ transform: `rotate(${f * 12}deg)` }} />
                  Reading royal-gypsy.com…
                </div>
                <ClickRing x={BTN.x} y={BTN.y} t={prog(f, pressAt + 1, 14)} />
                <Cursor x={cx} y={cy} press={press} opacity={prog(f, moveAt - 4, 6)} />
              </div>
            </AppWindow>
          </div>
        </Stage>
      </BlurX>

      {Array.from({ length: URL_TEXT.length }, (_, i) => (
        <Sfx key={i} at={typeAt + i * perChar} name={`key-${(i * 5) % 6 + 1}`} volume={0.28 + ((i * 7) % 3) * 0.05} />
      ))}
      <Sfx at={pressAt} name="mouse-click" volume={0.75} />
      <Sfx at={pressAt + 8} name="k-pluck_001" volume={0.3} />
      <Sfx at={S.frames - 16} name="swoosh" volume={0.45} />
    </AbsoluteFill>
  );
}
