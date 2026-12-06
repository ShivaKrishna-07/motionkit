// motionkit's mark: a viewfinder (four corners of a frame) around a lime dot, the frame in motion
import { useTheme } from "../../kit/theme";

export function Mark({ size = 100, draw = 1 }: { size?: number; draw?: number }) {
  const t = useTheme();
  const c = 7 * draw;
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" style={{ overflow: "visible" }}>
      <rect width={32} height={32} rx={8} fill="#111318" stroke="rgba(255,255,255,0.12)" strokeWidth={0.5} />
      <g fill="none" stroke={t.ink} strokeWidth={2.4} strokeLinecap="round" strokeLinejoin="round">
        <path d={`M7 ${7 + c}V7h${c}`} />
        <path d={`M${25 - c} 7h${c}v${c}`} />
        <path d={`M25 ${25 - c}v${c}h-${c}`} />
        <path d={`M${7 + c} 25h-${c}v-${c}`} />
      </g>
      <circle cx={16} cy={16} r={3.6 * draw} fill={t.accent} />
    </svg>
  );
}
