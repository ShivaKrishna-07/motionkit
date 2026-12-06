// Where a scene's main content sits: the whole frame, or, when the film shows captions, the part above them,
// so captions never cover the picture. Lay each scene's content out inside <Area>.
import { createContext, useContext, type CSSProperties, type ReactNode } from "react";
import { useLayout } from "../engine/layout";

/** Set by <Film> when it draws captions */
export const CaptionsShown = createContext(false);

/** The share of the height captions take at the bottom (vertical videos keep more room: platforms draw over the bottom) */
export const captionRoom = (vertical: boolean) => (vertical ? 0.34 : 0.22);

export function Area({ children, gap = 0, style }: { children: ReactNode; gap?: number; style?: CSSProperties }) {
  const on = useContext(CaptionsShown);
  const { vertical, height, u } = useLayout();
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: 0, bottom: on ? height * captionRoom(vertical) : 0, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: gap * u, ...style }}>
      {children}
    </div>
  );
}
