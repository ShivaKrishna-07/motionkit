// Prof: the bus to college, earbuds in. Prof Mode switches on with "Prof", the professor's voice moves the
// waveform, and the likely questions arrive as speech with how often each was asked; "ready" lands as a tick.
// Then the phone folds into the small black square that opens as the logo on the film's last hit.
import { useCurrentFrame } from "remotion";
import { noise2D } from "@remotion/noise";
import { Bus, Check, GraduationCap, Headphones, Mic, Volume2 } from "lucide-react";
import { GLIDE, IN, mix, prog, spr } from "../../../engine/motion";
import { Sfx, useScene } from "../../../engine/film";
import { P, heatOf } from "../theme";
import { Badge, Card, IconBox, Mark, Marker, Shot, Wordmark, at, sweep } from "../ui";

const PHONE = { w: 440, h: 906, cx: 1450, cy: 540 };
const SQUARE = 64;
const QUESTIONS = [
  { q: "What is a deadlock? Name its four conditions.", n: 7 },
  { q: "Explain paging with a neat diagram.", n: 6 },
];

/** The phone's screen at its own size: Prep with the Prof Mode switch, then Prof Mode itself */
function Screen({ f, on, mode, talk, turn }: { f: number; on: number; mode: number; talk: number; turn: number }) {
  return (
    <div style={{ position: "absolute", left: 0, top: 0, width: PHONE.w - 28, height: PHONE.h - 28, fontFamily: P.font, color: P.ink, background: "#fff" }}>
      {/* Prep's subject screen with the switch */}
      <div style={{ position: "absolute", inset: 0, padding: "84px 26px 0", opacity: 1 - mode }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <Mark size={38} />
          <Wordmark size={30} />
        </div>
        <div style={{ fontSize: 40, fontWeight: 800, letterSpacing: "-0.04em", marginTop: 34 }}>Operating Systems</div>
        <div style={{ fontSize: 20, color: P.muted, marginTop: 4 }}>Exam tomorrow · 10:00 AM</div>
        <Card pad={22} radius={18} style={{ marginTop: 28, display: "flex", alignItems: "center", gap: 14 }}>
          <IconBox icon={GraduationCap} size={50} />
          <div style={{ flex: 1 }}>
            <div style={{ fontSize: 25, fontWeight: 700 }}>Prof Mode</div>
            <div style={{ fontSize: 17, color: P.muted }}>Asks you out loud</div>
          </div>
          <div style={{ width: 74, height: 42, borderRadius: 99, background: mix(0, 1, on) > 0.5 ? P.ink : "#DDDDDD", position: "relative" }}>
            <div style={{ position: "absolute", top: 4, left: mix(4, 36, on), width: 34, height: 34, borderRadius: 99, background: "#fff", boxShadow: "0 2px 6px rgba(0,0,0,0.25)" }} />
          </div>
        </Card>
        {["Notes", "Syllabus", "PYQs"].map((x) => (
          <div key={x} style={{ marginTop: 14, height: 64, borderRadius: 14, border: `1px solid ${P.line}`, background: P.sunken, display: "flex", alignItems: "center", padding: "0 20px", fontSize: 22, fontWeight: 600 }}>
            {x}
          </div>
        ))}
      </div>

      {/* Prof Mode */}
      <div style={{ position: "absolute", inset: 0, opacity: mode, transform: `scale(${mix(1.06, 1, mode)})` }}>
        <div style={{ position: "absolute", top: 82, left: 0, right: 0, display: "flex", justifyContent: "center", gap: 8, alignItems: "center", fontSize: 20, fontWeight: 600, color: P.muted }}>
          <Headphones size={20} color={P.muted} /> Earbuds
        </div>
        <div style={{ position: "absolute", top: 128, left: 0, right: 0, textAlign: "center", fontSize: 34, fontWeight: 800, letterSpacing: "-0.03em" }}>Prof Mode</div>
        {[0, 1, 2].map((r) => {
          const k = ((f / 40 + r / 3) % 1) * talk;
          return <div key={r} style={{ position: "absolute", top: 330 - 70 - k * 60, left: (PHONE.w - 28) / 2 - 70 - k * 60, width: 140 + k * 120, height: 140 + k * 120, borderRadius: 999, border: `2px solid ${P.ink}`, opacity: (1 - k) * 0.25 * talk }} />;
        })}
        <div style={{ position: "absolute", top: 260, left: (PHONE.w - 28) / 2 - 70, width: 140, height: 140, borderRadius: 999, background: P.ink, display: "flex", alignItems: "center", justifyContent: "center" }}>
          <GraduationCap size={64} color="#fff" strokeWidth={1.8} />
        </div>
        <div style={{ position: "absolute", top: 460, left: 30, right: 30, height: 120, display: "flex", alignItems: "center", justifyContent: "center", gap: 7 }}>
          {Array.from({ length: 22 }, (_, i) => {
            const n = Math.abs(noise2D("wave", i * 0.35, f / 6));
            const env = 0.12 + 0.88 * talk;
            const centre = 1 - Math.abs(i - 10.5) / 13;
            return <div key={i} style={{ width: 8, height: 10 + 100 * n * env * centre, borderRadius: 4, background: P.ink }} />;
          })}
        </div>
        <div style={{ position: "absolute", top: 610, left: 0, right: 0, textAlign: "center", fontSize: 22, fontWeight: 600, color: P.muted, display: "flex", justifyContent: "center", alignItems: "center", gap: 8 }}>
          {turn > 0.5 ? (
            <>
              <Mic size={22} color={P.ink} /> <span style={{ color: P.ink }}>Your turn</span>
            </>
          ) : (
            <>
              <Volume2 size={22} color={P.muted} /> Prof is asking…
            </>
          )}
        </div>
        <div style={{ position: "absolute", bottom: 60, left: 26, right: 26, height: 8, borderRadius: 4, background: P.line }}>
          <div style={{ width: `${18 + talk * 22}%`, height: "100%", borderRadius: 4, background: P.ink }} />
        </div>
      </div>
    </div>
  );
}

export function Prof() {
  const f = useCurrentFrame();
  const S = useScene("prof");
  const college = S.word(4);
  const prof = S.word(5);
  const mode = S.word(6);
  const asks = S.word(7);
  const questions = S.word(11);
  const loud = S.word(13);
  const so = S.word(14);
  const ready = S.word(18);
  const fold = S.frames - 20;

  const ride = (f % 150) / 150;
  const buds = spr(f, college - 2, { damping: 14, stiffness: 200 });
  // The ride sits mid-frame until the first question, then moves up to make room
  const up = spr(f, asks - 6, { damping: 20, stiffness: 120 });
  const on = prog(f, prof, 8, GLIDE);
  const modeK = prog(f, mode - 2, 12);
  const talk = prog(f, asks - 4, 8) * (1 - prog(f, so - 6, 12)) + 0.25 * prog(f, loud - 2, 6) * (1 - prog(f, loud + 10, 10));
  const turn = prog(f, so - 4, 6);
  const done = spr(f, ready - 3, { damping: 15, stiffness: 180 });

  // The fold into the mark
  const k = prog(f, fold, 18, GLIDE);
  const W = mix(PHONE.w, SQUARE, k);
  const H = mix(PHONE.h, SQUARE, k);
  const cx = mix(PHONE.cx, 960, k);
  const restOut = 1 - prog(f, fold - 6, 12, IN);

  return (
    <Shot frames={S.frames} enter="whipUp" exit="none" push={0} inDur={13}>
      <div style={{ position: "absolute", inset: 0, opacity: restOut, filter: restOut < 1 ? `blur(${(1 - restOut) * 10}px)` : undefined }}>
        {/* The ride */}
        <div style={at(130, mix(300, 110, up))}>
          <Card pad={30} radius={22} style={{ width: 960, boxShadow: P.lift }}>
            <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
              <IconBox icon={Bus} size={60} />
              <div style={{ flex: 1, fontSize: 34, fontWeight: 700, letterSpacing: "-0.02em" }}>On the bus to college</div>
              <span style={{ fontSize: 28, fontWeight: 700, color: P.muted }}>28 min</span>
            </div>
            <div style={{ position: "relative", height: 40, marginTop: 18 }}>
              <div style={{ position: "absolute", left: 12, right: 12, top: 18, borderTop: `4px dashed #D2CEC4` }} />
              <div style={{ position: "absolute", left: 12, width: `calc((100% - 24px) * ${0.2 + ride * 0.6})`, top: 18, borderTop: `4px solid ${P.ink}` }} />
              <div style={{ position: "absolute", left: `calc(12px + (100% - 24px) * ${0.2 + ride * 0.6} - 13px)`, top: 7, width: 26, height: 26, borderRadius: 99, background: P.ink, border: "4px solid #fff", boxShadow: P.shadow }} />
              <span style={{ position: "absolute", left: 0, top: 30, fontSize: 18, color: P.muted, fontWeight: 600 }}>Home</span>
              <span style={{ position: "absolute", right: 0, top: 30, fontSize: 18, color: P.muted, fontWeight: 600 }}>College</span>
            </div>
          </Card>
        </div>
        <div style={{ ...at(130, mix(540, 345, up)), transform: `scale(${buds})`, transformOrigin: "left center" }}>
          <Badge tone="soft" size={26}>
            <Headphones size={26} color={P.ink} /> Earbuds connected
          </Badge>
        </div>

        {/* The questions, spoken */}
        {QUESTIONS.map((x, i) => {
          const t = spr(f, (i ? questions - 4 : asks + 4) - 2, { damping: 15, stiffness: 170 });
          return (
            <div key={x.q} style={{ ...at(130 + mix(-60, 0, t), 440 + i * 190), opacity: Math.min(1, t * 1.7) }}>
              <Card pad={28} radius={26} style={{ width: 960, borderBottomRightRadius: 6, boxShadow: P.lift, display: "flex", alignItems: "center", gap: 22 }}>
                <Volume2 size={34} color={P.muted} style={{ flexShrink: 0 }} />
                <div style={{ flex: 1, fontSize: 38, fontWeight: 700, letterSpacing: "-0.025em", lineHeight: 1.2 }}>{x.q}</div>
                <Badge size={24} style={{ background: heatOf(x.n), color: P.ink }}>
                  {x.n}×
                </Badge>
              </Card>
            </div>
          );
        })}
        <div style={{ ...at(130, 830 + mix(40, 0, done)), opacity: Math.min(1, done * 1.6), display: "flex", alignItems: "center", gap: 20, fontFamily: P.font }}>
          <div style={{ width: 76, height: 76, borderRadius: 99, background: P.ink, display: "flex", alignItems: "center", justifyContent: "center", transform: `scale(${done})` }}>
            <Check size={44} color="#fff" strokeWidth={3} />
          </div>
          <div style={{ fontSize: 64, fontWeight: 800, letterSpacing: "-0.045em" }}>
            You&apos;re <Marker k={sweep(f, ready + 2, 10)}>ready</Marker>
          </div>
        </div>
      </div>

      {/* The phone, folding into the mark at the end */}
      <div style={{ ...at(cx - W / 2, PHONE.cy - H / 2), width: W, height: H, borderRadius: mix(PHONE.w * 0.15, SQUARE * 0.24, k), background: P.ink, padding: mix(14, 0, k), boxShadow: `0 50px 90px rgba(20,20,20,${0.22 * (1 - k)}), 0 14px 30px rgba(20,20,20,${0.14 * (1 - k)})` }}>
        <div style={{ position: "relative", width: "100%", height: "100%", borderRadius: mix(PHONE.w * 0.12, 4, k), overflow: "hidden", opacity: 1 - prog(f, fold, 8, IN) }}>
          <div style={{ position: "absolute", left: 0, top: 0, transform: `scale(${Math.min(W / PHONE.w, H / PHONE.h)})`, transformOrigin: "0 0" }}>
            <Screen f={f} on={on} mode={modeK} talk={talk} turn={turn} />
          </div>
          <div style={{ position: "absolute", top: 15, left: "50%", width: 132, height: 37, marginLeft: -66, borderRadius: 999, background: P.ink, opacity: 1 - k }} />
        </div>
      </div>

      <Sfx at={college - 2} name="k-confirmation_002" volume={0.5} />
      <Sfx at={prof} name="switch" volume={0.85} />
      <Sfx at={mode - 2} name="k-maximize_004" volume={0.45} />
      <Sfx at={asks + 2} name="pop" volume={0.5} />
      <Sfx at={questions - 6} name="pop" volume={0.5} />
      <Sfx at={ready - 3} name="k-confirmation_004" volume={0.65} />
      <Sfx at={ready + 2} name="swoosh" volume={0.35} />
      <Sfx at={fold} name="k-minimize_004" volume={0.4} />
      <Sfx at={S.frames - 27} name="swell" volume={0.4} />
    </Shot>
  );
}
