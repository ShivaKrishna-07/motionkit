// The demo film's problem scenes move like reels: each slides up in with a vertical smear and leaves upward,
// on a dark grey canvas where nothing has colour yet.
import { useId, type ReactNode } from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { IN, OUT } from "../theme";
import { prog } from "../../../engine/motion";

export function Reel({ frames, children, leave = true }: { frames: number; children: ReactNode; leave?: boolean }) {
  const f = useCurrentFrame();
  const id = useId().replace(/:/g, "");
  const enter = prog(f, 0, 9, OUT);
  const exit = leave ? prog(f, frames - 7, 7, IN) : 0;
  const y = (1 - enter) * 1080 - exit * 1080;
  const smear = (1 - enter) * 60 + exit * 60;
  return (
    <AbsoluteFill>
      <svg width={0} height={0} style={{ position: "absolute" }}>
        <filter id={`by${id}`} x="-5%" y="-30%" width="110%" height="160%">
          <feGaussianBlur stdDeviation={`0 ${smear}`} />
        </filter>
      </svg>
      <AbsoluteFill style={{ transform: `translateY(${y}px)`, filter: smear > 0.5 ? `url(#by${id})` : undefined }}>{children}</AbsoluteFill>
    </AbsoluteFill>
  );
}
