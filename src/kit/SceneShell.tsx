// A scene's way in and way out, and the camera's slow push while it plays. Wrap each scene in it: cuts then
// feel designed (a whip, a zoom through, a rise) instead of a jump, and nothing on screen is ever fully still.
// The film's opening scene has no way in: its first frame is the thumbnail, so it must not start from nothing.
import { useContext, type ReactNode } from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import { BlurX, IN, mix, OUT, prog } from "../engine/motion";
import { SceneStart } from "../engine/film";
import { useLayout } from "../engine/layout";

/**
 * rise:  up from below with a blur          zoom: from slightly large and blurred, settling
 * whipL / whipR: a fast horizontal slide with motion blur (pair whipL out with whipL in)
 * push:  out only, the camera flies into the scene and it fades
 * drop:  in only, from small to full with a spring-like settle
 */
export type Move = "fade" | "rise" | "zoom" | "push" | "drop" | "whipL" | "whipR" | "none";

export function SceneShell({
  children,
  enter = "rise",
  leave = "fade",
  inFrames = 12,
  outFrames = 10,
  drift = 0.04,
}: {
  children: ReactNode;
  enter?: Move;
  leave?: Move;
  inFrames?: number;
  outFrames?: number;
  /** How far the camera pushes in over the scene (0.04 = 4%) */
  drift?: number;
}) {
  const f = useCurrentFrame();
  const { durationInFrames: d } = useVideoConfig();
  const { width, u } = useLayout();
  const opening = useContext(SceneStart) === 0;
  const a = enter === "none" || opening ? 1 : prog(f, 0, inFrames, OUT);
  const b = leave === "none" ? 0 : prog(f, d - outFrames, outFrames, IN);

  let x = 0;
  let y = 0;
  let scale = 1 + drift * (f / d);
  let blur = 0;
  let smear = 0;
  let opacity = 1;

  // The way in
  if (enter === "fade") opacity *= a;
  if (enter === "rise") (y += (1 - a) * 90 * u), (blur += (1 - a) * 10), (opacity *= Math.min(1, a * 1.6));
  if (enter === "zoom") (scale *= mix(1.18, 1, a)), (blur += (1 - a) * 14), (opacity *= Math.min(1, a * 1.8));
  if (enter === "drop") (scale *= mix(0.86, 1, a)), (opacity *= Math.min(1, a * 1.8));
  if (enter === "whipL") (x += (1 - a) * width * 0.7), (smear += (1 - a) * 60);
  if (enter === "whipR") (x -= (1 - a) * width * 0.7), (smear += (1 - a) * 60);

  // The way out
  if (leave === "fade") opacity *= 1 - b;
  if (leave === "rise") (y -= b * 90 * u), (blur += b * 10), (opacity *= 1 - b);
  if (leave === "zoom" || leave === "push") (scale *= mix(1, leave === "push" ? 1.5 : 1.18, b)), (blur += b * 12), (opacity *= 1 - b);
  if (leave === "drop") (scale *= mix(1, 0.86, b)), (opacity *= 1 - b);
  if (leave === "whipL") (x -= b * width * 0.7), (smear += b * 60);
  if (leave === "whipR") (x += b * width * 0.7), (smear += b * 60);

  return (
    <AbsoluteFill style={{ opacity, transform: `translate3d(${x}px, ${y}px, 0) scale(${scale})`, filter: blur > 0.1 ? `blur(${blur}px)` : undefined }}>
      {smear > 0.3 ? <BlurX amount={smear}>{children}</BlurX> : children}
    </AbsoluteFill>
  );
}
