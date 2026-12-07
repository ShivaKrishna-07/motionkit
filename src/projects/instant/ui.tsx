// Instant's own UI, rebuilt from client/src/components with the app's light tokens, so every screen in the film
// looks like the app: the phone, chat rows with unread badges, bubbles with ticks, the voice note's waveform,
// the chat header with "Online", the message bar, the incoming-call card, video tiles and call buttons, the
// avatars from its library (public/assets/avatars), and the Zap logo. Plus the film's light canvas.
import type { CSSProperties, ReactNode } from "react";
import { AbsoluteFill, Img, random, staticFile, useCurrentFrame } from "remotion";
import { noise2D } from "@remotion/noise";
import { evolvePath } from "@remotion/paths";
import { Check, CheckCheck, Mic, Paperclip, Phone as PhoneIcon, Play, Pause, Search, Smile, Video, Wifi, BatteryFull, Signal } from "lucide-react";
import { C, FONT, UI } from "./theme";

export const img = (file: string) => staticFile(`instant/${file}`);

/** The friends in the film, with the app's own avatars (Happy Kid, Cute Cat, Puppy, Panda, Fox, Bunny) */
export const PEOPLE = {
  kai: { name: "Kai", img: "avatars/avatar-1.png", tint: "#FFEBDD" },
  maya: { name: "Maya", img: "avatars/avatar-2.png", tint: "#FCE4E7" },
  leo: { name: "Leo", img: "avatars/avatar-3.png", tint: "#EEF1F6" },
  sofia: { name: "Sofía", img: "avatars/avatar-4.png", tint: "#EDEDEF" },
  arjun: { name: "Arjun", img: "avatars/avatar-5.png", tint: "#FFF1E3" },
  zoe: { name: "Zoe", img: "avatars/avatar-6.png", tint: "#FDF0F5" },
} as const;
export type Who = keyof typeof PEOPLE;
export const CREW: Who[] = ["maya", "leo", "sofia", "arjun", "zoe", "kai"];

export function Avatar({ who, size = 48, ring, style }: { who: Who; size?: number; ring?: string; style?: CSSProperties }) {
  const p = PEOPLE[who];
  return (
    <div style={{ width: size, height: size, borderRadius: 999, background: p.tint, overflow: "hidden", flexShrink: 0, boxShadow: ring ? `0 0 0 ${Math.max(2, size * 0.05)}px #fff, 0 0 0 ${Math.max(4, size * 0.09)}px ${ring}` : undefined, ...style }}>
      <Img src={img(p.img)} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
    </div>
  );
}

/** The group's avatar: three faces overlapping */
export function GroupAvatar({ size = 48 }: { size?: number }) {
  const s = size * 0.62;
  return (
    <div style={{ position: "relative", width: size, height: size, flexShrink: 0 }}>
      <Avatar who="maya" size={s} style={{ position: "absolute", left: 0, top: 0, boxShadow: "0 0 0 2px #fff" }} />
      <Avatar who="leo" size={s} style={{ position: "absolute", right: 0, top: size * 0.08, boxShadow: "0 0 0 2px #fff" }} />
      <Avatar who="sofia" size={s} style={{ position: "absolute", left: size * 0.19, bottom: 0, boxShadow: "0 0 0 2px #fff" }} />
    </div>
  );
}

/** A phone: dark bezel, white screen, the status bar */
export function Phone({ children, width = 400, height = 820, style, screen }: { children: ReactNode; width?: number; height?: number; style?: CSSProperties; screen?: CSSProperties }) {
  const pad = Math.round(width * 0.03);
  return (
    <div style={{ width, height, borderRadius: width * 0.14, background: C.bezel, padding: pad, boxShadow: C.phone, fontFamily: FONT, ...style }}>
      <div style={{ position: "relative", width: width - 2 * pad, height: height - 2 * pad, borderRadius: width * 0.115, background: UI.bg, overflow: "hidden", display: "flex", flexDirection: "column", color: UI.ink, ...screen }}>
        <div style={{ height: 44, flexShrink: 0, display: "flex", alignItems: "center", justifyContent: "space-between", padding: "0 28px", fontSize: 16, fontWeight: 700 }}>
          <span>9:41</span>
          <span style={{ position: "absolute", left: "50%", top: 10, width: 96, height: 26, borderRadius: 99, background: C.bezel, transform: "translateX(-50%)" }} />
          <span style={{ display: "flex", gap: 5, alignItems: "center" }}>
            <Signal size={15} strokeWidth={2.6} />
            <Wifi size={15} strokeWidth={2.6} />
            <BatteryFull size={19} strokeWidth={2.2} />
          </span>
        </div>
        {children}
      </div>
    </div>
  );
}

/** Message status: sent (one tick), delivered (two grey), read (two blue) */
export function Ticks({ state, size = 16, color }: { state: "sent" | "delivered" | "read"; size?: number; color?: string }) {
  if (state === "sent") return <Check size={size} strokeWidth={2.6} color={color ?? UI.faint} />;
  return <CheckCheck size={size} strokeWidth={2.6} color={state === "read" ? UI.tick : color ?? UI.faint} />;
}

/** A text bubble: yours in the app's primary (ink), theirs in muted, a square corner on the speaker's side */
export function Bubble({ out, children, time, ticks, size = 19, style, from }: { out?: boolean; children: ReactNode; time?: string; ticks?: "sent" | "delivered" | "read"; size?: number; style?: CSSProperties; from?: string }) {
  return (
    <div style={{ alignSelf: out ? "flex-end" : "flex-start", maxWidth: "80%", padding: `${size * 0.5}px ${size * 0.72}px ${size * 0.42}px`, borderRadius: size * 0.9, borderBottomRightRadius: out ? 4 : size * 0.9, borderBottomLeftRadius: out ? size * 0.9 : 4, background: out ? UI.ink : UI.muted, color: out ? "#fff" : UI.ink, fontSize: size, fontWeight: 500, lineHeight: 1.32, letterSpacing: "-0.01em", ...style }}>
      {from && <div style={{ fontSize: size * 0.72, fontWeight: 700, color: out ? "rgba(255,255,255,0.7)" : C.accentDeep, marginBottom: 2 }}>{from}</div>}
      <span>{children}</span>
      {(time || ticks) && (
        <span style={{ display: "inline-flex", alignItems: "center", gap: 4, marginLeft: 10, float: "right", marginTop: size * 0.38, fontSize: size * 0.62, fontWeight: 600, color: out ? "rgba(255,255,255,0.6)" : UI.mutedInk }}>
          {time}
          {ticks && <Ticks state={ticks} size={size * 0.8} color={out ? "rgba(255,255,255,0.6)" : undefined} />}
        </span>
      )}
    </div>
  );
}

/** Bar heights for a voice note, the same every render (seeded) */
export function waveBars(seed: string, n: number, opts: { quiet?: [number, number][]; loud?: number[] } = {}) {
  return Array.from({ length: n }, (_, i) => {
    const base = 0.25 + 0.55 * Math.abs(noise2D(seed, i / 6, 0)) + 0.2 * random(`${seed}-${i}`);
    if (opts.quiet?.some(([a, b]) => i >= a && i < b)) return 0.06 + 0.04 * random(`${seed}-q-${i}`);
    if (opts.loud?.includes(i)) return 1;
    return Math.min(0.92, base);
  });
}

/** The waveform: bars, played part in the progress colour */
export function Waveform({ bars, progress = 0, height = 34, gap = 3, width, color = "#C9C9C9", played = "#4a9eff", marks }: { bars: number[]; progress?: number; height?: number; gap?: number; width: number; color?: string; played?: string; marks?: (i: number) => string | undefined }) {
  const w = (width - gap * (bars.length - 1)) / bars.length;
  return (
    <div style={{ display: "flex", alignItems: "center", gap, height, width }}>
      {bars.map((b, i) => (
        <span key={i} style={{ width: w, height: Math.max(3, b * height), borderRadius: 9, background: marks?.(i) ?? (i / bars.length < progress ? played : color), flexShrink: 0 }} />
      ))}
    </div>
  );
}

/** The voice-note bubble: the sender's face with a mic badge, play, waveform, length, time and ticks */
export function VoiceBubble({ who, out, dur, progress = 0, playing, bars, width = 300, time, ticks, scale = 1 }: { who: Who; out?: boolean; dur: string; progress?: number; playing?: boolean; bars: number[]; width?: number; time?: string; ticks?: "sent" | "delivered" | "read"; scale?: number }) {
  const s = scale;
  return (
    <div style={{ alignSelf: out ? "flex-end" : "flex-start", display: "flex", alignItems: "center", gap: 12 * s, padding: `${10 * s}px ${14 * s}px`, borderRadius: 18 * s, borderBottomRightRadius: out ? 4 : 18 * s, borderBottomLeftRadius: out ? 18 * s : 4, background: out ? UI.ink : UI.muted, color: out ? "#fff" : UI.ink }}>
      <div style={{ position: "relative" }}>
        <Avatar who={who} size={44 * s} />
        <span style={{ position: "absolute", right: -3 * s, bottom: -3 * s, width: 20 * s, height: 20 * s, borderRadius: 99, background: UI.tick, display: "grid", placeItems: "center", boxShadow: `0 0 0 ${2 * s}px ${out ? UI.ink : UI.muted}` }}>
          <Mic size={11 * s} color="#fff" strokeWidth={2.8} />
        </span>
      </div>
      <span style={{ width: 38 * s, height: 38 * s, borderRadius: 99, background: out ? "#fff" : UI.ink, color: out ? UI.ink : "#fff", display: "grid", placeItems: "center", flexShrink: 0 }}>
        {playing ? <Pause size={18 * s} fill="currentColor" strokeWidth={0} /> : <Play size={18 * s} fill="currentColor" strokeWidth={0} style={{ marginLeft: 2 * s }} />}
      </span>
      <div style={{ display: "flex", flexDirection: "column", gap: 4 * s }}>
        <Waveform bars={bars} progress={progress} width={width * s} height={30 * s} gap={2.4 * s} color={out ? "rgba(255,255,255,0.35)" : "#C4C4C4"} played={out ? "#9cc6ff" : "#4a9eff"} />
        <div style={{ display: "flex", justifyContent: "space-between", fontSize: 13 * s, fontWeight: 600, color: out ? "rgba(255,255,255,0.65)" : UI.mutedInk }}>
          <span style={{ fontVariantNumeric: "tabular-nums" }}>{dur}</span>
          <span style={{ display: "inline-flex", gap: 4, alignItems: "center" }}>
            {time}
            {ticks && <Ticks state={ticks} size={14 * s} color={out ? "rgba(255,255,255,0.6)" : undefined} />}
          </span>
        </div>
      </div>
    </div>
  );
}

/** The photo the crew keeps sharing: a beach at sunset, drawn (no stock photo) */
export function BeachPhoto({ width = 260, height = 200, radius = 14, sun = 0 }: { width?: number; height?: number; radius?: number; sun?: number }) {
  return (
    <svg width={width} height={height} viewBox="0 0 260 200" preserveAspectRatio="xMidYMid slice" style={{ display: "block", borderRadius: radius }}>
      <defs>
        <linearGradient id="beach-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#ffb38a" />
          <stop offset="0.55" stopColor="#ffd6a5" />
          <stop offset="1" stopColor="#ffe9c7" />
        </linearGradient>
        <linearGradient id="beach-sea" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#4fb3d9" />
          <stop offset="1" stopColor="#2a7fb8" />
        </linearGradient>
      </defs>
      <rect width="260" height="200" fill="url(#beach-sky)" />
      <circle cx="160" cy={104 - sun * 6} r="30" fill="#fff3d6" />
      <circle cx="160" cy={104 - sun * 6} r="22" fill="#ffcf7a" />
      <rect y="112" width="260" height="50" fill="url(#beach-sea)" />
      {[120, 132, 144].map((y, i) => (
        <rect key={y} x={60 + i * 14} y={y} width={90 - i * 20} height="2.5" rx="1.2" fill="#ffe1a8" opacity={0.7 - i * 0.15} />
      ))}
      <path d="M0 160 Q 80 146 160 156 T 260 152 V 200 H 0 Z" fill="#f4d9a6" />
      <path d="M38 160 C 40 130 44 110 52 92" stroke="#3b2a20" strokeWidth="5" fill="none" strokeLinecap="round" />
      <path d="M52 92 c -16 -6 -30 0 -38 10 M52 92 c -8 -12 -22 -16 -34 -12 M52 92 c 6 -12 20 -16 32 -12 M52 92 c 14 -4 28 2 34 12 M52 92 c 2 -14 -2 -24 -8 -30" stroke="#2f5a3a" strokeWidth="6" fill="none" strokeLinecap="round" />
    </svg>
  );
}

/** The chat header: back, face, name, live status, call, video and search */
export function ChatHeader({ who, group, name, status = "Online", size = 1 }: { who?: Who; group?: boolean; name?: string; status?: string; size?: number }) {
  const s = size;
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 12 * s, padding: `${10 * s}px ${16 * s}px`, borderBottom: `1px solid ${UI.line}`, background: UI.card, flexShrink: 0 }}>
      {group ? <GroupAvatar size={42 * s} /> : <Avatar who={who ?? "maya"} size={42 * s} />}
      <div style={{ display: "flex", flexDirection: "column", gap: 1, flex: 1, minWidth: 0 }}>
        <span style={{ fontSize: 18 * s, fontWeight: 700, letterSpacing: "-0.01em", whiteSpace: "nowrap" }}>{name ?? (who ? PEOPLE[who].name : "Weekend Crew")}</span>
        <span style={{ display: "flex", alignItems: "center", gap: 6 * s, fontSize: 13 * s, fontWeight: 600, color: status === "Online" ? UI.green : UI.mutedInk }}>
          {status === "Online" && <span style={{ width: 7 * s, height: 7 * s, borderRadius: 99, background: UI.green }} />}
          {status}
        </span>
      </div>
      {[PhoneIcon, Video, Search].map((I, i) => (
        <span key={i} style={{ width: 34 * s, height: 34 * s, borderRadius: 99, display: "grid", placeItems: "center", color: UI.inkSoft }}>
          <I size={19 * s} strokeWidth={2.2} />
        </span>
      ))}
    </div>
  );
}

/** The message bar: paperclip, the input with its emoji button, and the round mic (or send) */
export function MessageBar({ text, size = 1, placeholder = "Type a message...", send, children }: { text?: string; size?: number; placeholder?: string; send?: boolean; children?: ReactNode }) {
  const s = size;
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 10 * s, padding: `${10 * s}px ${12 * s}px ${16 * s}px`, borderTop: `1px solid ${UI.line}`, background: UI.card, flexShrink: 0 }}>
      <Paperclip size={20 * s} color={UI.mutedInk} strokeWidth={2.2} />
      <div style={{ flex: 1, height: 40 * s, borderRadius: 99, background: UI.muted, display: "flex", alignItems: "center", padding: `0 ${14 * s}px`, fontSize: 16 * s, color: text ? UI.ink : UI.faint, fontWeight: 500, gap: 8, overflow: "hidden", whiteSpace: "nowrap" }}>
        <span style={{ flex: 1, overflow: "hidden" }}>{text || placeholder}</span>
        <Smile size={18 * s} color={UI.mutedInk} strokeWidth={2.2} />
      </div>
      {children ?? (
        <span style={{ width: 42 * s, height: 42 * s, borderRadius: 99, background: UI.ink, color: "#fff", display: "grid", placeItems: "center" }}>
          {send ? <svg width={18 * s} height={18 * s} viewBox="0 0 24 24"><path d="M3 11.5 21 3l-8.5 18-2-7.5z" fill="#fff" /></svg> : <Mic size={19 * s} strokeWidth={2.4} />}
        </span>
      )}
    </div>
  );
}

/** A chat-list row: face, name and time, preview and ticks or the unread badge */
export function ChatRow({ who, group, name, preview, time, unread, ticks, active, size = 1, style }: { who?: Who; group?: boolean; name: string; preview: ReactNode; time: string; unread?: number | string; ticks?: "sent" | "delivered" | "read"; active?: boolean; size?: number; style?: CSSProperties }) {
  const s = size;
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 14 * s, padding: `${12 * s}px ${14 * s}px`, borderRadius: 14 * s, background: active ? UI.muted : "transparent", ...style }}>
      <div style={{ position: "relative" }}>
        {group ? <GroupAvatar size={52 * s} /> : <Avatar who={who ?? "maya"} size={52 * s} />}
        {unread !== undefined && (
          <span style={{ position: "absolute", top: -4 * s, right: -8 * s, minWidth: 24 * s, height: 24 * s, padding: `0 ${7 * s}px`, borderRadius: 99, background: UI.ink, color: "#fff", fontSize: 13 * s, fontWeight: 800, display: "grid", placeItems: "center", boxShadow: `0 0 0 ${2.5 * s}px #fff`, fontVariantNumeric: "tabular-nums" }}>{unread}</span>
        )}
      </div>
      <div style={{ flex: 1, minWidth: 0, display: "flex", flexDirection: "column", gap: 3 * s }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", gap: 8 }}>
          <span style={{ fontSize: 18 * s, fontWeight: 700, letterSpacing: "-0.01em", whiteSpace: "nowrap" }}>{name}</span>
          <span style={{ fontSize: 13 * s, fontWeight: 600, color: unread !== undefined ? UI.ink : UI.mutedInk }}>{time}</span>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 5 * s, fontSize: 15 * s, color: UI.mutedInk, whiteSpace: "nowrap", overflow: "hidden" }}>
          {ticks && <Ticks state={ticks} size={15 * s} />}
          <span style={{ overflow: "hidden", textOverflow: "ellipsis" }}>{preview}</span>
        </div>
      </div>
    </div>
  );
}

/** A round call button: mute, camera, speaker (white) or end (red) */
export function CallButton({ icon: I, tone = "light", size = 64, off }: { icon: typeof PhoneIcon; tone?: "light" | "end" | "accept"; size?: number; off?: boolean }) {
  const bg = tone === "end" ? UI.redDeep : tone === "accept" ? UI.green : off ? UI.ink : "#ffffff";
  const fg = tone === "light" && !off ? UI.ink : "#ffffff";
  return (
    <span style={{ width: size, height: size, borderRadius: 999, background: bg, color: fg, display: "grid", placeItems: "center", boxShadow: tone === "light" ? "0 8px 20px rgba(23,23,30,0.14), 0 0 0 1px rgba(23,23,30,0.06)" : `0 12px 26px ${tone === "end" ? "rgba(220,38,38,0.35)" : "rgba(22,163,74,0.35)"}` }}>
      <I size={size * 0.4} strokeWidth={2.3} style={tone === "end" ? { transform: "rotate(135deg)" } : undefined} />
    </span>
  );
}

/** A video tile: a bright room behind the person (their avatar), breathing a little while they talk */
export function VideoTile({ who, width, height, radius = 24, talking = 0, label = true, style, room = ["#fde8d7", "#f7d1c4"], faceSize = 0.6, faceY = 0.46 }: { who: Who; width: number; height: number; radius?: number; talking?: number; label?: boolean; style?: CSSProperties; room?: [string, string]; faceSize?: number; faceY?: number }) {
  const f = useCurrentFrame();
  const bob = Math.sin(f / 7) * 2 * talking;
  const face = Math.min(width, height) * faceSize;
  return (
    <div style={{ position: "relative", width, height, borderRadius: radius, overflow: "hidden", background: `radial-gradient(120% 90% at 30% 20%, ${room[0]} 0%, ${room[1]} 100%)`, ...style }}>
      {/* A window and a shelf, so it reads as a room */}
      <div style={{ position: "absolute", right: width * 0.08, top: height * 0.1, width: width * 0.26, height: height * 0.34, borderRadius: 10, background: "rgba(255,255,255,0.55)", boxShadow: "inset 0 0 0 6px rgba(255,255,255,0.4)" }} />
      <div style={{ position: "absolute", left: width * 0.06, top: height * 0.22, width: width * 0.2, height: 6, borderRadius: 4, background: "rgba(120,80,60,0.18)" }} />
      <div style={{ position: "absolute", left: "50%", top: height * faceY - face / 2, width: face, height: face, transform: `translate(-50%, ${bob}px)` }}>
        <Avatar who={who} size={face} style={{ background: "transparent" }} />
      </div>
      {label && (
        <span style={{ position: "absolute", left: 16, bottom: 16, padding: "6px 12px", borderRadius: 99, background: "rgba(255,255,255,0.85)", fontFamily: FONT, fontSize: 16, fontWeight: 700, color: UI.ink }}>{PEOPLE[who].name}</span>
      )}
    </div>
  );
}

/** Lucide's Zap bolt, so the logo can draw itself */
export const ZAP = "M4 14a1 1 0 0 1-.78-1.63l9.9-10.2a.5.5 0 0 1 .86.46l-1.92 6.02A1 1 0 0 0 13 10h7a1 1 0 0 1 .78 1.63l-9.9 10.2a.5.5 0 0 1-.86-.46l1.92-6.02A1 1 0 0 0 11 14z";

/** The logo's tile: the app's ink square with a white bolt; `draw` 0→1 strokes it in, then it fills */
export function LogoMark({ size = 120, draw = 1, glow = 0 }: { size?: number; draw?: number; glow?: number }) {
  const ev = evolvePath(Math.min(1, draw * 1.15), ZAP);
  const fill = Math.max(0, (draw - 0.7) / 0.3);
  return (
    <div style={{ position: "relative", width: size, height: size }}>
      <div style={{ position: "absolute", inset: -size * 0.35, borderRadius: 999, background: `radial-gradient(circle, rgba(63,91,255,${0.32 * glow}) 0%, rgba(63,91,255,0) 65%)` }} />
      <div style={{ position: "absolute", inset: 0, borderRadius: size * 0.27, background: UI.ink, display: "grid", placeItems: "center", boxShadow: `0 ${size * 0.16}px ${size * 0.36}px rgba(23,23,30,0.25)` }}>
        <svg width={size * 0.58} height={size * 0.58} viewBox="0 0 24 24">
          <path d={ZAP} fill={`rgba(255,255,255,${fill})`} stroke="#fff" strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round" strokeDasharray={ev.strokeDasharray} strokeDashoffset={ev.strokeDashoffset} />
        </svg>
      </div>
    </div>
  );
}

/** A soft pill (chip) */
export function Pill({ children, tone = "light", size = 18, style, icon }: { children: ReactNode; tone?: "light" | "accent" | "ink" | "green" | "soft"; size?: number; style?: CSSProperties; icon?: ReactNode }) {
  const look = {
    light: { background: "#fff", color: UI.ink, boxShadow: C.liftSoft },
    accent: { background: C.accent, color: "#fff", boxShadow: "0 12px 28px rgba(63,91,255,0.32)" },
    ink: { background: UI.ink, color: "#fff", boxShadow: "0 12px 28px rgba(23,23,30,0.25)" },
    green: { background: UI.greenSoft, color: UI.green },
    soft: { background: C.accentSoft, color: C.accentDeep },
  }[tone];
  return (
    <span style={{ display: "inline-flex", alignItems: "center", gap: size * 0.45, padding: `${size * 0.42}px ${size * 0.85}px`, borderRadius: 999, fontFamily: FONT, fontSize: size, fontWeight: 700, letterSpacing: "-0.01em", whiteSpace: "nowrap", ...look, ...style }}>
      {icon}
      {children}
    </span>
  );
}

/** The film's canvas: near-white, a faint dot grid drifting, two soft lights (the accent and the tick blue), grain */
export function Canvas({ glow = 1 }: { glow?: number }) {
  const f = useCurrentFrame();
  const ax = noise2D("ia", f / 260, 0) * 200;
  const ay = noise2D("ib", f / 300, 0) * 120;
  const bx = noise2D("ic", f / 280, 1) * 220;
  const by = noise2D("id", f / 320, 1) * 140;
  return (
    <AbsoluteFill style={{ background: `radial-gradient(120% 100% at 50% 40%, #ffffff 0%, ${C.canvas} 60%, #eef0f4 100%)`, overflow: "hidden" }}>
      <div style={{ position: "absolute", left: 160 + ax, top: -160 + ay, width: 900, height: 900, borderRadius: 999, background: C.accent, opacity: 0.075 * glow, filter: "blur(170px)" }} />
      <div style={{ position: "absolute", right: 60 + bx, bottom: -300 + by, width: 860, height: 860, borderRadius: 999, background: C.sky, opacity: 0.08 * glow, filter: "blur(170px)" }} />
      <div
        style={{
          position: "absolute",
          inset: -40,
          backgroundImage: "radial-gradient(rgba(23,23,30,0.075) 1.3px, transparent 1.7px)",
          backgroundSize: "36px 36px",
          backgroundPosition: `${(f * 0.22) % 36}px ${(f * 0.1) % 36}px`,
          maskImage: "radial-gradient(75% 70% at 50% 50%, black 25%, transparent 90%)",
          WebkitMaskImage: "radial-gradient(75% 70% at 50% 50%, black 25%, transparent 90%)",
        }}
      />
      <AbsoluteFill style={{ opacity: 0.035, mixBlendMode: "multiply" }}>
        <svg width="100%" height="100%">
          <filter id={`ig${f % 6}`}>
            <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves={2} seed={f % 6} stitchTiles="stitch" />
            <feColorMatrix type="saturate" values="0" />
          </filter>
          <rect width="100%" height="100%" filter={`url(#ig${f % 6})`} />
        </svg>
      </AbsoluteFill>
    </AbsoluteFill>
  );
}

/** A burst of soft light on a hit (light film: a white bloom, never a dark flash) */
export function Bloom({ at, dur = 14, strength = 0.8, color = "#ffffff" }: { at: number; dur?: number; strength?: number; color?: string }) {
  const f = useCurrentFrame();
  const t = (f - at) / dur;
  if (t < 0 || t > 1) return null;
  return <AbsoluteFill style={{ background: `radial-gradient(60% 60% at 50% 45%, ${color} 0%, rgba(255,255,255,0) 70%)`, opacity: strength * (1 - t) * (1 - t), pointerEvents: "none" }} />;
}

/** A fingertip on a touch screen: a soft grey dot that squeezes on `press` (0→1), with its ring on release */
export function Finger({ x, y, press = 0, ring = 0, opacity = 1 }: { x: number; y: number; press?: number; ring?: number; opacity?: number }) {
  const r = 30;
  return (
    <>
      {ring > 0 && ring < 1 && (
        <div style={{ position: "absolute", left: x - 46, top: y - 46, width: 92, height: 92, borderRadius: 999, border: `3px solid ${C.accent}`, opacity: (1 - ring) * opacity, transform: `scale(${0.4 + ring * 1.3})`, zIndex: 60 }} />
      )}
      <div style={{ position: "absolute", left: x - r, top: y - r, width: 2 * r, height: 2 * r, borderRadius: 999, background: "rgba(23,23,30,0.22)", border: "3px solid rgba(255,255,255,0.9)", boxShadow: "0 10px 24px rgba(23,23,30,0.25)", opacity, transform: `scale(${1 - 0.22 * press})`, zIndex: 61 }} />
    </>
  );
}

/** A wrapper that grows to its content's height as `t` goes 0→1, so items added to a list push the others smoothly */
export function Grow({ t, max = 400, children, style }: { t: number; max?: number; children: ReactNode; style?: CSSProperties }) {
  return (
    <div style={{ maxHeight: t * max, overflow: "hidden", flexShrink: 0, display: "flex", flexDirection: "column", ...style }}>
      <div style={{ display: "flex", flexDirection: "column", opacity: Math.min(1, t * 1.6), transform: `translateY(${(1 - t) * 14}px) scale(${0.94 + 0.06 * t})`, transformOrigin: "50% 100%" }}>{children}</div>
    </div>
  );
}

/** Where the video call sits on screen in Translate and Recap, so the cut between them is a match cut */
export const CALL_BOX = { x: 330, y: 150, w: 1260, h: 720 };

const ROOMS: [string, string][] = [["#fde8d7", "#f7d1c4"], ["#e3efff", "#cfe0fb"], ["#e6f6ea", "#cdebd6"], ["#fff3d6", "#fbe3b0"]];

/**
 * A video call window: the first person full size, opening into a 2×2 grid as `grid` goes 0→1; you in a small
 * tile at the top right; the call buttons in a frosted bar at the bottom. `press` squeezes the red button.
 */
export function CallWindow({ people, grid = 0, talking, press = 0, width = CALL_BOX.w, height = CALL_BOX.h, children }: { people: Who[]; grid?: number; talking?: Who; press?: number; width?: number; height?: number; children?: ReactNode }) {
  const g = 12;
  const qw = (width - 3 * g) / 2;
  const qh = (height - 3 * g) / 2;
  return (
    <div style={{ position: "relative", width, height, borderRadius: 40, overflow: "hidden", background: "#E9EBEF", boxShadow: C.lift, fontFamily: FONT }}>
      {people.map((who, i) => {
        const qx = g + (i % 2) * (qw + g);
        const qy = g + Math.floor(i / 2) * (qh + g);
        const first = i === 0;
        const x = first ? qx * grid : qx;
        const y = first ? qy * grid : qy;
        const w = first ? width + (qw - width) * grid : qw;
        const h = first ? height + (qh - height) * grid : qh;
        const t = first ? 1 : Math.max(0, Math.min(1, grid * 1.4 - i * 0.12));
        return (
          <div key={who} style={{ position: "absolute", left: x, top: y, opacity: t, transform: `scale(${0.85 + 0.15 * t})`, zIndex: first ? 0 : 1 }}>
            <VideoTile who={who} width={w} height={h} radius={first ? 28 * grid : 28} faceSize={first ? 0.5 + 0.1 * grid : 0.6} faceY={first ? 0.36 + 0.1 * grid : 0.46} talking={talking === who ? 1 : 0} room={ROOMS[i % ROOMS.length]} style={talking === who && grid > 0.5 ? { boxShadow: `inset 0 0 0 4px ${UI.green}` } : undefined} />
          </div>
        );
      })}
      <div style={{ position: "absolute", right: 24, top: 24, width: 190, height: 130, borderRadius: 20, overflow: "hidden", boxShadow: "0 0 0 3px #fff, 0 12px 28px rgba(23,23,30,0.2)", opacity: 1 - grid, zIndex: 2 }}>
        <VideoTile who="kai" width={190} height={130} radius={0} label={false} room={["#eef1f6", "#dfe4ec"]} />
      </div>
      {children}
      <div style={{ position: "absolute", left: "50%", bottom: 26, transform: "translateX(-50%)", display: "flex", gap: 18, padding: "12px 18px", borderRadius: 99, background: "rgba(255,255,255,0.72)", boxShadow: C.liftSoft, zIndex: 3 }}>
        <CallButton icon={Mic} size={62} />
        <CallButton icon={Video} size={62} />
        <span style={{ transform: `scale(${1 - 0.15 * press})` }}>
          <CallButton icon={PhoneIcon} tone="end" size={62} />
        </span>
      </div>
    </div>
  );
}
