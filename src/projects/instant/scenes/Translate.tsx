// Write in English, your friend reads it in Spanish. Kai types a message; it flies to Sofía's phone and flips into
// Spanish as it lands. Then the phones drop away for a video call with live captions: Sofía speaks Spanish, the
// caption turns into English as she talks.
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { Languages } from "lucide-react";
import { SceneShell } from "../../../kit/SceneShell";
import { CLAMP, GLIDE, IN, mix, prog, spr, typed } from "../../../engine/motion";
import { Sfx, useScene } from "../../../engine/film";
import { C, FONT, UI } from "../theme";
import { Bubble, CALL_BOX, CallWindow, ChatHeader, MessageBar, Phone, Pill } from "../ui";

const L = { x: 250, y: 90 };
const R = { x: 1230, y: 90 };
const W = 440;
const H = 900;
const EN = "Can you send the address?";
const ES = "¿Puedes enviar la dirección?";

const CAPTIONS = [
  { es: "Llego a las seis.", en: "I'll arrive at six." },
  { es: "¿Llevo algo de comer?", en: "Should I bring some food?" },
];

export function Translate() {
  const f = useCurrentFrame();
  const S = useScene("translate");
  const typeAt = S.word(0) - 4;
  const sendAt = S.word(2) + 10;
  const landAt = sendAt + 12;
  const flipAt = S.word(8) - 8;
  const callAt = S.word(9) - 8;
  const liveAt = S.word(12);
  const turnAt = S.word(13);
  const nextAt = S.word(14);
  const fly = prog(f, sendAt, 12, GLIDE);
  const flip = prog(f, flipAt, 10);
  const away = prog(f, callAt - 4, 12, IN);
  const call = spr(f, callAt + 2, { damping: 18, stiffness: 140 });
  const camera = 1 + 0.025 * interpolate(f, [0, callAt], [0, 1], CLAMP);

  const caption = (i: number, from: number, turn: number) => {
    const c = CAPTIONS[i];
    const shown = prog(f, from, 8);
    const en = prog(f, turn, 10);
    return { c, shown, en };
  };
  const cap = f < nextAt - 2 ? caption(0, liveAt, turnAt) : caption(1, nextAt - 2, nextAt + 10);

  return (
    <SceneShell enter="zoom" leave="none" inFrames={12} drift={0}>
      <AbsoluteFill style={{ fontFamily: FONT }}>
        {/* Part 1: the two phones */}
        <AbsoluteFill style={{ transform: `scale(${camera}) translateY(${away * 900}px)`, opacity: 1 - away }}>
          <div style={{ position: "absolute", left: L.x, top: L.y }}>
            <Phone width={W} height={H}>
              <ChatHeader who="sofia" size={0.92} />
              <div style={{ flex: 1, display: "flex", flexDirection: "column", justifyContent: "flex-end", gap: 10, padding: "12px 14px" }}>
                <Bubble out size={21} time="5:40" ticks="read">Have a safe flight!</Bubble>
                <Bubble size={21} time="6:02">Thanks! Almost at Goa!</Bubble>
                <span style={{ display: "flex", alignItems: "center", gap: 5, fontSize: 13, fontWeight: 700, color: C.accent, marginTop: -4 }}><Languages size={14} /> Translated from Spanish</span>
                {f >= sendAt && (
                  <div style={{ alignSelf: "flex-end", transform: `scale(${mix(0.8, 1, prog(f, sendAt, 8))})`, transformOrigin: "100% 100%" }}>
                    <Bubble out size={21} time="6:03" ticks={f < landAt ? "sent" : f < flipAt + 10 ? "delivered" : "read"}>{EN}</Bubble>
                  </div>
                )}
              </div>
              <MessageBar text={f < sendAt ? typed(EN, f, typeAt, 1.1) : ""} send size={0.9} />
            </Phone>
          </div>
          <div style={{ position: "absolute", left: R.x, top: R.y }}>
            <Phone width={W} height={H}>
              <ChatHeader who="kai" size={0.92} />
              <div style={{ flex: 1, display: "flex", flexDirection: "column", justifyContent: "flex-end", gap: 10, padding: "12px 14px" }}>
                <Bubble size={21} time="5:40">¡Buen viaje!</Bubble>
                <span style={{ display: "flex", alignItems: "center", gap: 5, fontSize: 13, fontWeight: 700, color: C.accent, marginTop: -4 }}><Languages size={14} /> Translated from English</span>
                <Bubble out size={21} time="6:02" ticks="read">¡Gracias! ¡Ya casi llego a Goa!</Bubble>
                {f >= landAt && (
                  <div style={{ alignSelf: "flex-start", display: "flex", flexDirection: "column", gap: 5, perspective: 600 }}>
                    <div style={{ transform: `rotateX(${flip < 0.5 ? flip * 180 : (flip - 1) * 180}deg) scale(${mix(0.8, 1, prog(f, landAt, 8))})`, transformOrigin: "0% 100%" }}>
                      <Bubble size={21} time="6:03">{flip < 0.5 ? EN : ES}</Bubble>
                    </div>
                    <span style={{ display: "flex", alignItems: "center", gap: 5, fontSize: 13, fontWeight: 700, color: C.accent, opacity: prog(f, flipAt + 6, 8) }}>
                      <Languages size={14} /> Translated from English · See original
                    </span>
                  </div>
                )}
              </div>
              <MessageBar size={0.9} />
            </Phone>
          </div>
          {/* The message in flight, and the two languages named on their words */}
          {fly > 0 && fly < 1 && (
            <div style={{ position: "absolute", left: mix(L.x + 230, R.x + 150, fly), top: mix(L.y + 720, R.y + 700, fly) - Math.sin(fly * Math.PI) * 170, transform: `translate(-50%, -50%) scale(${1 + 0.15 * Math.sin(fly * Math.PI)})`, filter: "drop-shadow(0 18px 30px rgba(23,23,30,0.22))" }}>
              <Bubble out size={20}>{EN}</Bubble>
            </div>
          )}
          <div style={{ position: "absolute", left: 0, right: 0, top: 380, display: "flex", flexDirection: "column", alignItems: "center", gap: 26 }}>
            {[
              { at: S.word(2), label: "English", tone: "ink" as const },
              { at: S.word(8), label: "Spanish", tone: "accent" as const },
            ].map((p) => {
              const t = spr(f, p.at, { damping: 12, stiffness: 220 });
              return (
                <span key={p.label} style={{ opacity: Math.min(1, t * 2), transform: `scale(${t})` }}>
                  <Pill tone={p.tone} size={34}>{p.label}</Pill>
                </span>
              );
            })}
          </div>
        </AbsoluteFill>

        {/* Part 2: the call, with live captions */}
        {f >= callAt && (
          <div style={{ position: "absolute", left: CALL_BOX.x, top: CALL_BOX.y, opacity: Math.min(1, call * 1.5), transform: `translateY(${(1 - call) * 300}px) scale(${mix(0.9, 1, call)})` }}>
            <CallWindow people={["sofia"]} talking={f >= liveAt - 4 ? "sofia" : undefined}>
              <div style={{ position: "absolute", left: 28, top: 26, opacity: prog(f, liveAt - 2, 8), zIndex: 4 }}>
                <Pill tone="light" size={22} icon={<span style={{ width: 12, height: 12, borderRadius: 99, background: UI.red, opacity: 0.5 + 0.5 * Math.abs(Math.sin(f / 6)) }} />}>
                  Live captions · ES → EN
                </Pill>
              </div>
              <div style={{ position: "absolute", left: "50%", bottom: 136, transform: `translateX(-50%) translateY(${(1 - cap.shown) * 20}px)`, opacity: cap.shown, zIndex: 4, display: "flex", flexDirection: "column", alignItems: "center", gap: 8, padding: "18px 34px", borderRadius: 26, background: "rgba(23,23,23,0.78)", color: "#fff", whiteSpace: "nowrap" }}>
                <span style={{ fontSize: mix(40, 22, cap.en), fontWeight: mix(800, 600, cap.en), color: `rgba(255,255,255,${mix(1, 0.6, cap.en)})` }}>{cap.c.es}</span>
                {cap.en > 0 && <span style={{ fontSize: 44, fontWeight: 800, letterSpacing: "-0.02em", maxHeight: cap.en * 60, overflow: "hidden" }}>{typed(cap.c.en, f, f < nextAt - 2 ? turnAt : nextAt + 10, 0.8)}</span>}
              </div>
            </CallWindow>
          </div>
        )}

        {Array.from({ length: 10 }, (_, i) => (
          <Sfx key={i} at={typeAt + i * 2.8} name={`key-${(i % 6) + 1}`} volume={0.45} />
        ))}
        <Sfx at={S.word(2)} name="pop" volume={0.6} />
        <Sfx at={sendAt} name="swoosh" volume={0.5} />
        <Sfx at={landAt} name="pop" volume={0.7} />
        <Sfx at={flipAt} name="page-turn" volume={0.7} />
        <Sfx at={S.word(8)} name="k-pluck_001" volume={0.7} />
        <Sfx at={callAt - 4} name="whoosh" volume={0.6} />
        <Sfx at={callAt + 2} name="k-maximize_004" volume={0.6} />
        <Sfx at={liveAt} name="k-select_003" volume={0.6} />
        <Sfx at={turnAt} name="switch" volume={0.6} />
        <Sfx at={nextAt - 2} name="pop" volume={0.5} />
      </AbsoluteFill>
    </SceneShell>
  );
}
