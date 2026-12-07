// The basics, shown working between two phones: Maya's message flies to Leo's phone and the ticks turn blue,
// his photo flies back, her voice note goes over and plays, then his video call rings and both screens open into
// it. On "real time" a live link pulses between them.
import type { ReactNode } from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { Mic, MicOff, Phone as PhoneIcon, Video, Zap } from "lucide-react";
import { SceneShell } from "../../../kit/SceneShell";
import { CLAMP, GLIDE, mix, prog, spr } from "../../../engine/motion";
import { Sfx, useScene } from "../../../engine/film";
import { C, FONT, UI } from "../theme";
import { Avatar, BeachPhoto, Bubble, CallButton, ChatHeader, Finger, Grow, MessageBar, Phone, Ticks, VideoTile, VoiceBubble, waveBars } from "../ui";

const L = { x: 250, y: 90 };
const R = { x: 1230, y: 90 };
const W = 440;
const H = 900;
const BARS = waveBars("base-note", 26);

/** A message in flight between the phones, on an arc */
function Flight({ f, at, from, to, children }: { f: number; at: number; from: [number, number]; to: [number, number]; children: ReactNode }) {
  const t = prog(f, at, 11, GLIDE);
  if (f < at || t >= 1) return null;
  const x = mix(from[0], to[0], t);
  const y = mix(from[1], to[1], t) - Math.sin(t * Math.PI) * 150;
  return <div style={{ position: "absolute", left: x, top: y, transform: `translate(-50%, -50%) scale(${1 + Math.sin(t * Math.PI) * 0.12}) rotate(${(to[0] > from[0] ? 1 : -1) * Math.sin(t * Math.PI) * 6}deg)`, filter: "drop-shadow(0 18px 30px rgba(23,23,30,0.22))", zIndex: 40 }}>{children}</div>;
}

export function Base() {
  const f = useCurrentFrame();
  const S = useScene("base");
  const m1 = S.word(0);
  const m2 = S.word(1);
  const m3 = S.word(2);
  const ring = S.word(5);
  const accept = S.word(6) + 2;
  const live = S.word(7);
  const arrive = (at: number) => at + 11;
  const tick1 = f < arrive(m1) ? "sent" : f < arrive(m1) + 7 ? "delivered" : "read";
  const tick2 = f < arrive(m2) ? "sent" : f < arrive(m2) + 7 ? "delivered" : "read";
  const tick3 = f < arrive(m3) ? "sent" : f < arrive(m3) + 6 ? "delivered" : "read";
  const play = interpolate(f, [arrive(m3) + 4, S.frames], [0, 0.9], CLAMP);
  const callIn = spr(f, ring, { damping: 16, stiffness: 200 });
  const open = prog(f, accept, 14);
  const tap = interpolate(f, [accept - 8, accept - 2, accept, accept + 6, accept + 12], [0, 1, 1, 1, 0], CLAMP);
  const press = interpolate(f, [accept - 3, accept, accept + 4], [0, 1, 0], CLAMP);
  const linkT = prog(f, live, 14);

  // The feature named over the phones, swapping on each word
  const names: [number, string][] = [[m1, "Messages"], [m2, "Photos"], [m3, "Voice notes"], [ring, "Video calls"], [live, "All in real time"]];
  const current = names.filter(([at]) => f >= at - 1).length - 1;

  const screen = (side: "maya" | "leo") => {
    const mine = side === "maya";
    return (
      <>
        <ChatHeader who={mine ? "leo" : "maya"} size={0.92} />
        <div style={{ flex: 1, display: "flex", flexDirection: "column", justifyContent: "flex-end", gap: 10, padding: "12px 14px", overflow: "hidden" }}>
          <Bubble out={!mine} size={21} time="9:30">you back from Pune?</Bubble>
          <Bubble out={mine} size={21} time="9:31" ticks={mine ? "read" : undefined}>yesss, finally</Bubble>
          <Bubble out={!mine} size={21} time="9:38">Free this weekend?</Bubble>
          <Grow t={prog(f, mine ? m1 : arrive(m1), 10)} max={120}>
            <Bubble out={mine} size={21} time="9:41" ticks={mine ? tick1 : undefined}>Beach on Saturday?</Bubble>
          </Grow>
          <Grow t={prog(f, mine ? arrive(m2) : m2, 10)} max={260}>
            <div style={{ alignSelf: mine ? "flex-start" : "flex-end", padding: 6, borderRadius: 18, background: mine ? UI.muted : UI.ink, display: "flex", flexDirection: "column", gap: 4 }}>
              <BeachPhoto width={210} height={160} radius={13} />
              <span style={{ display: "flex", justifyContent: "flex-end", alignItems: "center", gap: 4, padding: "0 6px 2px", fontSize: 12, fontWeight: 600, color: mine ? UI.mutedInk : "rgba(255,255,255,0.6)" }}>9:41 {!mine && <Ticks state={tick2} size={14} color="rgba(255,255,255,0.6)" />}</span>
            </div>
          </Grow>
          <Grow t={prog(f, mine ? m3 : arrive(m3), 10)} max={120}>
            <VoiceBubble who="maya" out={mine} dur={mine ? "0:12" : `0:${String(Math.round(play * 12)).padStart(2, "0")}`} bars={BARS} progress={mine ? 0 : play} playing={!mine && play > 0} width={150} scale={0.86} time="9:42" ticks={mine ? tick3 : undefined} />
          </Grow>
        </div>
        <MessageBar size={0.9} />
        {/* The call: a card rings on Maya's phone; both screens open into video from the button */}
        {mine && f >= ring && open < 1 && (
          <div style={{ position: "absolute", left: 12, right: 12, top: 52, padding: "16px 16px", borderRadius: 24, background: "#fff", boxShadow: C.lift, display: "flex", alignItems: "center", gap: 12, transform: `translateY(${mix(-160, 0, callIn)}px)`, zIndex: 5 }}>
            <Avatar who="leo" size={50} />
            <div style={{ flex: 1, display: "flex", flexDirection: "column" }}>
              <span style={{ fontSize: 18, fontWeight: 800 }}>Leo</span>
              <span style={{ fontSize: 14, fontWeight: 600, color: UI.mutedInk, display: "flex", gap: 5, alignItems: "center" }}><Video size={14} /> Video call</span>
            </div>
            <CallButton icon={PhoneIcon} tone="end" size={46} />
            <CallButton icon={Video} tone="accept" size={46} />
          </div>
        )}
        {!mine && f >= ring && open < 1 && (
          <div style={{ position: "absolute", left: 0, right: 0, bottom: 120, display: "flex", justifyContent: "center", zIndex: 5, opacity: callIn }}>
            <span style={{ padding: "10px 18px", borderRadius: 99, background: UI.ink, color: "#fff", fontSize: 16, fontWeight: 700 }}>Calling Maya…</span>
          </div>
        )}
        {open > 0 && (
          <div style={{ position: "absolute", inset: 0, clipPath: `circle(${open * 140}% at ${mine ? "88% 11%" : "50% 85%"})`, zIndex: 6 }}>
            <VideoTile who={mine ? "leo" : "maya"} width={W - 26} height={H - 26} radius={0} talking={1} room={mine ? ["#e3efff", "#cfe0fb"] : ["#fde8d7", "#f7d1c4"]} />
            <div style={{ position: "absolute", right: 16, top: 56, width: 104, height: 150, borderRadius: 18, overflow: "hidden", boxShadow: "0 0 0 3px #fff" }}>
              <VideoTile who={mine ? "maya" : "leo"} width={104} height={150} radius={0} label={false} room={mine ? ["#fde8d7", "#f7d1c4"] : ["#e3efff", "#cfe0fb"]} />
            </div>
            <div style={{ position: "absolute", left: 0, right: 0, bottom: 36, display: "flex", justifyContent: "center", gap: 18 }}>
              <CallButton icon={Mic} size={58} />
              <CallButton icon={MicOff} size={58} off />
              <CallButton icon={PhoneIcon} tone="end" size={58} />
            </div>
          </div>
        )}
      </>
    );
  };

  return (
    <SceneShell enter="whipL" leave="whipL" inFrames={10} outFrames={9} drift={0.03}>
      <AbsoluteFill style={{ fontFamily: FONT }}>
        {/* The live link between the phones */}
        <svg width={1920} height={1080} style={{ position: "absolute", inset: 0, opacity: linkT }}>
          <path d="M700 560 C 840 460, 1080 460, 1220 560" stroke={C.accent} strokeWidth={4} strokeDasharray="2 16" strokeLinecap="round" fill="none" strokeDashoffset={-f * 2.4} />
        </svg>
        <div style={{ position: "absolute", left: 960 - 56, top: 420, width: 112, height: 112, borderRadius: 34, background: UI.ink, display: "grid", placeItems: "center", opacity: linkT, transform: `scale(${spr(f, live, { damping: 11, stiffness: 220 })})`, boxShadow: `0 0 0 ${10 + 10 * Math.abs(Math.sin(f / 8))}px rgba(63,91,255,0.14), 0 24px 50px rgba(23,23,30,0.25)` }}>
          <Zap size={56} color="#fff" fill="#fff" />
        </div>

        <div style={{ position: "absolute", left: L.x, top: L.y }}>
          <Phone width={W} height={H}>{screen("maya")}</Phone>
        </div>
        <div style={{ position: "absolute", left: R.x, top: R.y }}>
          <Phone width={W} height={H}>{screen("leo")}</Phone>
        </div>

        <Flight f={f} at={m1} from={[L.x + 300, L.y + 690]} to={[R.x + 110, R.y + 600]}>
          <Bubble out size={20}>Beach on Saturday?</Bubble>
        </Flight>
        <Flight f={f} at={m2} from={[R.x + 270, R.y + 560]} to={[L.x + 130, L.y + 560]}>
          <div style={{ padding: 6, borderRadius: 18, background: UI.ink }}><BeachPhoto width={180} height={136} radius={13} /></div>
        </Flight>
        <Flight f={f} at={m3} from={[L.x + 230, L.y + 700]} to={[R.x + 150, R.y + 700]}>
          <VoiceBubble who="maya" out dur="0:12" bars={BARS} width={150} scale={0.86} />
        </Flight>
        <Finger x={L.x + 13 + 363} y={L.y + 13 + 93} press={press} ring={prog(f, accept, 16, (t) => t)} opacity={tap} />

        {/* What's being shown, named above */}
        <div style={{ position: "absolute", left: 0, right: 0, top: 40, display: "flex", justifyContent: "center" }}>
          {names.map(([at, name], i) => {
            const inT = prog(f, at - 1, 10);
            const outT = i < names.length - 1 ? prog(f, names[i + 1][0] - 1, 8) : 0;
            if (i !== current && !(i === current - 1 && outT < 1)) return null;
            return (
              <span key={name} style={{ position: "absolute", fontSize: 54, fontWeight: 800, letterSpacing: "-0.04em", color: i === names.length - 1 ? C.accent : C.ink, opacity: inT * (1 - outT), transform: `translateY(${mix(30, 0, inT) - outT * 30}px)`, whiteSpace: "nowrap" }}>{name}</span>
            );
          })}
        </div>

        <Sfx at={m1} name="swoosh" volume={0.3} />
        <Sfx at={arrive(m1)} name="pop" volume={0.7} />
        <Sfx at={arrive(m1) + 7} name="k-tick_002" volume={0.8} />
        <Sfx at={m2} name="swoosh" volume={0.5} />
        <Sfx at={arrive(m2)} name="shutter-modern" volume={0.5} />
        <Sfx at={m3} name="swoosh" volume={0.5} />
        <Sfx at={arrive(m3)} name="pop" volume={0.7} />
        <Sfx at={ring} name="k-select_003" volume={0.7} />
        <Sfx at={accept} name="mouse-click" volume={0.6} />
        <Sfx at={accept + 1} name="k-maximize_004" volume={0.6} />
        <Sfx at={live} name="k-confirmation_002" volume={0.6} />
        <Sfx at={S.frames - 10} name="whip" volume={0.6} />
      </AbsoluteFill>
    </SceneShell>
  );
}
