// Pain: three beats of the night before. Group chats full of "final" notes scatter across the frame; a plea for
// the 2019 paper is seen by everyone and answered by no one; the lecture is three hours long. Its duration badge
// grows to fill the frame, then folds into a small black square: the Prep mark, which the drop opens.
import { interpolate, useCurrentFrame } from "remotion";
import { CheckCheck, FileText, Play } from "lucide-react";
import { CLAMP, GLIDE, IN, mix, prog, spr } from "../../../engine/motion";
import { Sfx, useScene } from "../../../engine/film";
import { P } from "../theme";
import { Card, IconBox, Marker, Shot, at, sweep } from "../ui";

type Chat = { name: string; members: number; who: string; text?: string; file?: string; x: number; y: number; r: number; unread: number };

const CHATS: Chat[] = [
  { name: "CSE-B Official", members: 68, who: "Rahul", file: "notes_final_FINAL.pdf", x: 110, y: 96, r: -4, unread: 12 },
  { name: "OS Exam 2024", members: 141, who: "Sneha", text: "unit 3 notes anyone??", x: 735, y: 60, r: 3, unread: 37 },
  { name: "Backbenchers", members: 22, who: "Vamsi", file: "OS_notes (2).pdf", x: 1370, y: 130, r: -3, unread: 8 },
  { name: "Lab batch 2", members: 31, who: "Arjun", text: "check the other group", x: 150, y: 640, r: 3, unread: 5 },
  { name: "Class reps", members: 9, who: "Priya", text: "is this the new syllabus??", x: 760, y: 700, r: -2, unread: 21 },
  { name: "Seniors CSE", members: 203, who: "Kiran", file: "notes_v3_REAL.pdf", x: 1350, y: 600, r: 4, unread: 64 },
];

function ChatCard({ c }: { c: Chat }) {
  return (
    <Card pad={22} radius={20} style={{ width: 410 }}>
      <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
        <div style={{ width: 46, height: 46, borderRadius: 99, background: "#EFEDE8", border: `1px solid ${P.line}`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 18, fontWeight: 700 }}>
          {c.name
            .split(/[\s-]/)
            .slice(0, 2)
            .map((w) => w[0])
            .join("")}
        </div>
        <div style={{ flex: 1 }}>
          <div style={{ fontSize: 23, fontWeight: 700, letterSpacing: "-0.01em" }}>{c.name}</div>
          <div style={{ fontSize: 16, color: P.muted }}>{c.members} members</div>
        </div>
      </div>
      <div style={{ marginTop: 16, background: P.sunken, border: `1px solid ${P.line}`, borderRadius: 16, padding: "12px 16px" }}>
        <div style={{ fontSize: 16, fontWeight: 600, color: P.muted }}>{c.who}</div>
        {c.text && <div style={{ fontSize: 25, fontWeight: 500, marginTop: 3 }}>{c.text}</div>}
        {c.file && (
          <div style={{ display: "flex", alignItems: "center", gap: 12, marginTop: 6 }}>
            <IconBox icon={FileText} size={46} style={{ background: "#fff" }} />
            <div>
              <div style={{ fontSize: 22, fontWeight: 600 }}>{c.file}</div>
              <div style={{ fontSize: 15, color: P.muted }}>PDF · 2.4 MB</div>
            </div>
          </div>
        )}
      </div>
    </Card>
  );
}

/** The duration badge, drawn at full size and scaled: small in the player's corner, then the whole frame, then the mark */
const BIG = { w: 660, h: 206, font: 150, r: 103 };
const SQUARE = 64;

export function Pain() {
  const f = useCurrentFrame();
  const S = useScene("pain");
  const scattered = S.word(2);
  const group = S.word(4);
  const past = S.word(6);
  const papers = S.word(7);
  const nowhere = S.word(9);
  const and = S.word(10);
  const three = S.word(15);
  const long = S.word(17);
  const end = S.frames;
  const fold = end - 22;

  // Beat 1: the chats, in a heap from the phone, spread out on "scattered"
  const beat2 = prog(f, past - 4, 12);
  const beat3 = prog(f, and - 2, 12, IN);

  // Beat 2: the plea, seen by everyone
  const plea = spr(f, past, { damping: 14, stiffness: 180 });
  const seen = Math.round(interpolate(f, [papers, nowhere + 8], [3, 63], { ...CLAMP, easing: GLIDE }));
  const shake = f > nowhere && f < nowhere + 14 ? Math.sin((f - nowhere) * 1.9) * (1 - (f - nowhere) / 14) * 10 : 0;

  // Beat 3: the lecture, its badge, the fold into the mark
  const card = spr(f, and + 4, { damping: 18, stiffness: 140 });
  const cardY = mix(380, 0, card);
  const grow = spr(f, three, { damping: 14, stiffness: 150 });
  const k = prog(f, fold, 16, GLIDE);
  const line = prog(f, long, 16, GLIDE);
  const small = { cx: 1376, cy: 646 + cardY, s: 0.2 };
  const cx = mix(small.cx, 960, grow);
  const cy = mix(mix(small.cy, 470, grow), 540, k);
  const sc = mix(small.s, 1, grow);
  const restFade = 1 - prog(f, fold - 4, 10, IN);

  return (
    <Shot frames={S.frames} enter="zoomOut" exit="none" push={0} inDur={10}>
      {/* Beat 1 and 2: the chats */}
      <div style={{ position: "absolute", inset: 0, opacity: (1 - beat3) * mix(1, 0.28, beat2), filter: beat2 > 0 ? `blur(${beat2 * 5}px)` : undefined, transform: `scale(${mix(1, 0.94, beat2)})` }}>
        {CHATS.map((c, i) => {
          const t = spr(f, scattered + i * 2, { damping: 16, stiffness: 110 });
          const heapX = 470 + (i % 3) * 290;
          const heapY = 250 + Math.floor(i / 3) * 250 + (i % 2) * 40;
          const drift = Math.sin((f + i * 30) / 34) * 5;
          const badge = spr(f, group - 4 + i * 3, { damping: 12, stiffness: 260 });
          return (
            <div key={c.name} style={{ ...at(mix(heapX, c.x, t), mix(heapY, c.y, t) + drift), transform: `rotate(${mix(c.r * 0.4 + (i - 2.5) * 2, c.r, t)}deg)`, zIndex: i }}>
              <ChatCard c={c} />
              <div style={{ position: "absolute", top: -14, right: -14, minWidth: 46, height: 46, padding: "0 12px", borderRadius: 99, background: P.ink, color: "#fff", fontSize: 21, fontWeight: 700, display: "flex", alignItems: "center", justifyContent: "center", transform: `scale(${badge})` }}>
                {c.unread}
              </div>
            </div>
          );
        })}
      </div>

      {/* Beat 2: the plea */}
      <div style={{ ...at(960, 420), transform: `translate(-50%, -50%) translateX(${shake}px) scale(${mix(0.6, 1, plea)}) translateY(${-beat3 * 120}px)`, opacity: Math.min(1, plea * 1.5) * (1 - beat3), filter: beat3 > 0 ? `blur(${beat3 * 10}px)` : undefined, fontFamily: P.font }}>
        <div style={{ background: P.ink, color: "#fff", borderRadius: "40px 40px 10px 40px", padding: "34px 50px", fontSize: 66, fontWeight: 700, letterSpacing: "-0.025em", whiteSpace: "nowrap", boxShadow: "0 30px 60px rgba(0,0,0,0.18)" }}>
          anyone has the 2019 paper??
          <div style={{ display: "flex", justifyContent: "flex-end", alignItems: "center", gap: 8, marginTop: 10, fontSize: 22, fontWeight: 500, color: "rgba(255,255,255,0.6)" }}>
            10:02 PM <CheckCheck size={24} color="rgba(255,255,255,0.75)" />
          </div>
        </div>
        <div style={{ display: "flex", justifyContent: "flex-end", gap: 26, marginTop: 22, fontSize: 36, fontWeight: 600, color: P.muted, opacity: prog(f, papers - 2, 10) }}>
          <span style={{ fontVariantNumeric: "tabular-nums" }}>Seen by {seen}</span>
          <span style={{ color: P.ink, fontWeight: 800 }}>
            <Marker k={sweep(f, nowhere, 10)}>0 replies</Marker>
          </span>
        </div>
      </div>

      {/* Beat 3: the lecture */}
      <div style={{ ...at(460, 120 + cardY), opacity: Math.min(1, card * 2) * restFade * mix(1, 0.32, grow), transform: `scale(${mix(1, 0.94, grow)})`, filter: grow > 0.05 ? `blur(${grow * 4}px)` : undefined }}>
        <Card pad={0} radius={22} style={{ width: 1000, overflow: "hidden", boxShadow: P.lift }}>
          <div style={{ position: "relative", height: 562, background: "linear-gradient(135deg, #EFEBE1, #E4DED0)", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center" }}>
            <div style={{ fontSize: 30, fontWeight: 700, color: P.muted, letterSpacing: "0.14em" }}>FULL COURSE</div>
            <div style={{ fontSize: 92, fontWeight: 800, letterSpacing: "-0.04em", marginTop: 6 }}>Operating Systems</div>
            <div style={{ marginTop: 34, width: 112, height: 112, borderRadius: 99, background: "rgba(10,10,10,0.88)", display: "flex", alignItems: "center", justifyContent: "center" }}>
              <Play size={50} color="#fff" fill="#fff" style={{ marginLeft: 8 }} />
            </div>
            <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: 6, background: "rgba(0,0,0,0.12)" }}>
              <div style={{ width: `${0.4 + Math.max(0, f - and) * 0.01}%`, height: "100%", background: P.ink }} />
            </div>
          </div>
          <div style={{ padding: "24px 30px 28px" }}>
            <div style={{ fontSize: 34, fontWeight: 700, letterSpacing: "-0.015em" }}>Operating Systems: Full Course, Units 1 to 5</div>
            <div style={{ fontSize: 24, color: P.muted, marginTop: 6 }}>Lecture · 0:00 / 3:04:12</div>
          </div>
        </Card>
      </div>

      {/* The length, stretched across the frame on "long" */}
      <div style={{ ...at(0, 470 - 2), width: 1920, height: 4, background: P.ink, opacity: 0.85 * restFade, transform: `scaleX(${line})`, transformOrigin: "50% 50%" }} />

      {/* The badge: corner of the player → the frame → the mark */}
      {f >= and && (
        <div style={{ ...at(cx, cy), transform: `translate(-50%, -50%) scale(${sc})`, opacity: Math.min(1, card * 2) }}>
          <div
            style={{
              width: mix(BIG.w, SQUARE, k),
              height: mix(BIG.h, SQUARE, k),
              borderRadius: mix(BIG.r, SQUARE * 0.24, k),
              background: P.ink,
              color: "#fff",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontFamily: P.font,
              fontWeight: 800,
              fontSize: BIG.font,
              letterSpacing: "-0.04em",
              fontVariantNumeric: "tabular-nums",
              boxShadow: grow > 0.05 && k < 0.6 ? `0 ${40 * grow}px ${80 * grow}px rgba(0,0,0,${0.22 * grow})` : undefined,
            }}
          >
            <span style={{ opacity: 1 - prog(f, fold, 6, IN) }}>3:04:12</span>
          </div>
        </div>
      )}

      <Sfx at={scattered - 6} name="swoosh" volume={0.6} />
      {CHATS.slice(0, 4).map((_, i) => (
        <Sfx key={i} at={group - 4 + i * 6} name="k-pluck_001" volume={0.45} />
      ))}
      <Sfx at={past} name="k-drop_002" volume={0.7} />
      <Sfx at={nowhere} name="swoosh" volume={0.35} />
      <Sfx at={and + 4} name="k-maximize_004" volume={0.6} />
      <Sfx at={three} name="k-bong_001" volume={0.8} />
      <Sfx at={three} name="whip" volume={0.5} />
      <Sfx at={long - 3} name="swoosh" volume={0.5} />
      <Sfx at={fold} name="k-minimize_004" volume={0.7} />
      <Sfx at={end - 27} name="swell" volume={0.4} />
    </Shot>
  );
}
