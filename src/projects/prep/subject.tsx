// The subject page both the library and the heatmap scenes show, so the cut between them is invisible: the same
// window, header and tabs, with the Notes tab's files and videos or the Syllabus tab's topics underneath. Sizes
// are in the window's own pixels; WIN says where it sits in the frame.
import type { CSSProperties } from "react";
import { Download, Eye, FileText, Play } from "lucide-react";
import { mix } from "../../engine/motion";
import { P } from "./theme";
import { Card, IconBox, Marker } from "./ui";

export const WIN = { x: 180, y: 90, w: 1560, h: 900 };
/** Top of the page's content in the frame (below the window's chrome and the app's navbar) */
export const BODY_Y = WIN.y + 44 + 76;

export const TABS = ["Notes", "Syllabus", "PYQs", "Videos"];
const TAB_W = [82, 120, 72, 92];
const TAB_GAP = 46;
export const TAB_X = TAB_W.map((_, i) => 56 + TAB_W.slice(0, i).reduce((a, w) => a + w + TAB_GAP, 0));
export const TAB_Y = 166;
/**
 * The camera across the library → heatmap cut: the window scales about this point, the library pushes it to
 * HANDOFF_SCALE in its last second and the heatmap starts there; the cursor rests at HANDOFF across the cut.
 */
export const CAMERA_ORIGIN = "40% 62%";
export const HANDOFF_SCALE = 1.03;
export const HANDOFF = { x: 1180, y: 700 };
/** Where a point of the window lands in the frame once the camera has scaled it by s */
export const onCamera = (p: { x: number; y: number }, s: number) => {
  const ox = WIN.x + 0.4 * WIN.w;
  const oy = WIN.y + 0.62 * WIN.h;
  return { x: ox + (p.x - ox) * s, y: oy + (p.y - oy) * s };
};

/** A tab's centre in the frame, for the cursor */
export const tabCentre = (i: number) => ({ x: WIN.x + TAB_X[i] + TAB_W[i] / 2, y: BODY_Y + TAB_Y + 18 });

/** The page's header: where you are, the subject, its tabs (`active` may be between two tabs while it moves) */
export function SubjectHeader({ active, marks = [0, 0, 0], style }: { active: number; marks?: number[]; style?: CSSProperties }) {
  const i0 = Math.floor(active);
  const t = active - i0;
  const ux = mix(TAB_X[i0], TAB_X[Math.min(i0 + 1, 3)], t);
  const uw = mix(TAB_W[i0], TAB_W[Math.min(i0 + 1, 3)], t);
  return (
    <div style={{ position: "absolute", left: 0, top: 0, right: 0, height: 214, ...style }}>
      <div style={{ position: "absolute", left: 56, top: 32, fontSize: 23, fontWeight: 600, color: P.muted }}>JNTUH › CSE › 2nd Year</div>
      <div style={{ position: "absolute", left: 54, top: 66, fontSize: 66, fontWeight: 800, letterSpacing: "-0.045em" }}>Operating Systems</div>
      {TABS.map((l, i) => {
        const on = Math.abs(active - i) < 0.5;
        return (
          <div key={l} style={{ position: "absolute", left: TAB_X[i], top: TAB_Y, fontSize: 28, fontWeight: on ? 700 : 600, color: on ? P.ink : P.muted, whiteSpace: "nowrap" }}>
            {i < 3 ? <Marker k={marks[i] ?? 0}>{l}</Marker> : l}
          </div>
        );
      })}
      <div style={{ position: "absolute", left: ux, top: TAB_Y + 46, width: uw, height: 4, borderRadius: 4, background: P.ink }} />
      <div style={{ position: "absolute", left: 56, right: 56, top: TAB_Y + 50, height: 1, background: P.line }} />
    </div>
  );
}

export const UNITS = ["Unit 1 · Introduction to OS", "Unit 2 · Process Management", "Unit 3 · Deadlocks & Memory", "Unit 4 · Virtual Memory & Files", "Unit 5 · Disk & I/O"];

/** A PDF as the app's PdfCard draws it: the file icon, its name, View and Download */
export function PdfCard({ name, style }: { name: string; style?: CSSProperties }) {
  return (
    <Card pad={0} radius={12} style={{ height: 86, display: "flex", alignItems: "center", padding: "0 22px", gap: 18, ...style }}>
      <IconBox icon={FileText} size={52} />
      <div style={{ flex: 1, fontSize: 26, fontWeight: 600, letterSpacing: "-0.01em" }}>{name}</div>
      <IconBox icon={Eye} size={44} />
      <IconBox icon={Download} size={44} />
    </Card>
  );
}

/** The subject's videos card */
export function VideoCard({ style }: { style?: CSSProperties }) {
  return (
    <Card pad={0} radius={14} style={{ width: 464, overflow: "hidden", ...style }}>
      <div style={{ height: 250, background: "linear-gradient(135deg, #EFEBE1, #E2DCCD)", display: "flex", alignItems: "center", justifyContent: "center", position: "relative" }}>
        <div style={{ width: 86, height: 86, borderRadius: 99, background: "rgba(10,10,10,0.88)", display: "flex", alignItems: "center", justifyContent: "center" }}>
          <Play size={38} color="#fff" fill="#fff" style={{ marginLeft: 6 }} />
        </div>
        <div style={{ position: "absolute", left: 22, top: 18, fontSize: 20, fontWeight: 700, color: P.muted, letterSpacing: "0.12em" }}>VIDEOS</div>
      </div>
      <div style={{ padding: "18px 22px 22px" }}>
        <div style={{ fontSize: 27, fontWeight: 700, letterSpacing: "-0.015em" }}>Operating Systems lectures</div>
        <div style={{ fontSize: 21, color: P.muted, marginTop: 4 }}>100+ videos, picked for the syllabus</div>
      </div>
    </Card>
  );
}

/** The Notes tab: the units' PDFs, and the videos card beside them; `arrive(i)` 0→1 for each piece */
export function NotesBody({ arrive, fade = 1 }: { arrive: (i: number) => number; fade?: number }) {
  return (
    <div style={{ position: "absolute", left: 0, top: 240, right: 0, bottom: 0, opacity: fade }}>
      {UNITS.map((u, i) => {
        const t = arrive(i);
        return <PdfCard key={u} name={u} style={{ position: "absolute", left: 56, top: i * 100, width: 920, opacity: Math.min(1, t * 1.6), transform: `translateY(${mix(40, 0, t)}px)` }} />;
      })}
      <VideoCard style={{ position: "absolute", left: 1040, top: 0, opacity: Math.min(1, arrive(5) * 1.6), transform: `translateY(${mix(40, 0, arrive(5))}px)` }} />
    </div>
  );
}
