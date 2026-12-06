// Real footage and photos in a scene: filling their box from a focus point, graded with a look, with a slow
// camera push across the scene and punch-in zooms placed on words (`punch={[{ at: word(3) }]}`), the way edited
// talking videos cut in on what matters. Footage plays frame-exact with OffthreadVideo; prepare clips first with
// scripts/footage.mjs (steady frame rate, fast seeking).
import type { CSSProperties, ReactNode } from "react";
import { Img, OffthreadVideo, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { GLIDE, mix, prog, spr } from "../engine/motion";
import { LOOKS, type LookName } from "./looks";

/** A zoom in at a frame of the scene, held, then eased back out (hold: Infinity keeps it) */
export type Punch = { at: number; scale?: number; hold?: number };

type Framing = {
  look?: LookName;
  /** Which point stays in view when the box crops it: x, y from 0 to 1 */
  focus?: [number, number];
  /** Scale at the scene's start and end: the slow push (1 to 1 holds still) */
  zoom?: [number, number];
  punch?: Punch[];
  fit?: "cover" | "contain";
  radius?: number;
  style?: CSSProperties;
};

const url = (src: string) => (/^(https?:|data:|blob:)/.test(src) ? src : staticFile(src));

/** The look's layers over the picture */
function Grade({ look }: { look: LookName }) {
  const l = LOOKS[look];
  const layer: CSSProperties = { position: "absolute", inset: 0, pointerEvents: "none" };
  return (
    <>
      {l.lift && <div style={{ ...layer, background: l.lift, mixBlendMode: "lighten" }} />}
      {l.tint && <div style={{ ...layer, background: l.tint, mixBlendMode: "soft-light" }} />}
      {l.vignette && <div style={{ ...layer, background: `radial-gradient(ellipse at center, transparent 45%, rgba(0,0,0,${l.vignette}) 100%)` }} />}
    </>
  );
}

function Frame({ look = "none", focus = [0.5, 0.5], zoom = [1, 1.06], punch = [], radius = 0, style, children }: Framing & { children: ReactNode }) {
  const f = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const push = mix(zoom[0], zoom[1], prog(f, 0, durationInFrames, GLIDE));
  const punched = punch.reduce((k, p) => {
    const hold = p.hold ?? 45;
    const amount = spr(f, p.at, { damping: 20, stiffness: 320 }) - (Number.isFinite(hold) ? spr(f, p.at + hold, { damping: 200 }) : 0);
    return k * mix(1, p.scale ?? 1.14, amount);
  }, 1);
  return (
    <div style={{ position: "relative", overflow: "hidden", borderRadius: radius, width: "100%", height: "100%", ...style }}>
      <div style={{ position: "absolute", inset: 0, transform: `scale(${push * punched})`, transformOrigin: `${focus[0] * 100}% ${focus[1] * 100}%`, filter: LOOKS[look].filter }}>{children}</div>
      <Grade look={look} />
    </div>
  );
}

/**
 * A video clip (a path under public/, or a URL). from: the clip second to start at; it plays from the start of
 * the scene or Sequence it's in.
 */
export function Footage({ src, from = 0, volume = 1, muted = false, rate = 1, fit = "cover", focus = [0.5, 0.5], ...framing }: Framing & { src: string; from?: number; volume?: number; muted?: boolean; rate?: number }) {
  const { fps } = useVideoConfig();
  return (
    <Frame focus={focus} {...framing}>
      <OffthreadVideo src={url(src)} trimBefore={Math.round(from * fps)} volume={volume} muted={muted} playbackRate={rate} style={{ width: "100%", height: "100%", objectFit: fit, objectPosition: `${focus[0] * 100}% ${focus[1] * 100}%` }} />
    </Frame>
  );
}

/** A still photo with the same framing, look and camera push (pan: where the focus drifts to, in % of the box) */
export function Photo({ src, fit = "cover", focus = [0.5, 0.5], pan = [0, 0], zoom = [1, 1.08], ...framing }: Framing & { src: string; pan?: [number, number] }) {
  const f = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const t = prog(f, 0, durationInFrames, GLIDE);
  return (
    <Frame focus={focus} zoom={zoom} {...framing}>
      <Img src={url(src)} style={{ width: "100%", height: "100%", objectFit: fit, objectPosition: `${focus[0] * 100}% ${focus[1] * 100}%`, transform: `translate(${pan[0] * t}%, ${pan[1] * t}%)` }} />
    </Frame>
  );
}
