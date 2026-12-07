// "Email is a second job. Nobody signed up for it."
// An inbox that never stops: rows pour in at the top, faster and faster, the unread count races up, new-mail
// toasts pop over it, and the headline lands on "second job". The full inbox is there from the first frame.
import { interpolate, useCurrentFrame } from "remotion";
import { Paperclip } from "lucide-react";
import { CAT, SHADOW, UI, type Cat } from "../theme";
import { CLAMP, mix, prog, spr } from "../../../engine/motion";
import { Sfx, useScene } from "../../../engine/film";
import { Avatar, Shot, Word } from "../ui";

type Row = { from: string; subject: string; snippet: string; cat: Cat; clip?: boolean };
const ROWS: Row[] = [
  { from: "Maya Chen", subject: "Re: Q3 proposal — any update?", snippet: "Just following up on my last email about the…", cat: "Professional" },
  { from: "Streamly", subject: "Your free trial ends tomorrow", snippet: "After that, your plan renews at ₹649 a month…", cat: "Finance" },
  { from: "Daily Brew", subject: "5 things to read this morning", snippet: "Good morning! Here's what's happening today…", cat: "Newsletter" },
  { from: "Northwind Labs", subject: "Interview invitation — Product Designer", snippet: "We'd love to meet you on Thursday at 11:00…", cat: "Job" },
  { from: "Leo Park", subject: "Invoice #2041 for November", snippet: "Hi! Please find the invoice attached for…", cat: "Finance", clip: true },
  { from: "Security Alert", subject: "New sign-in on Windows", snippet: "We noticed a new sign-in to your account…", cat: "Notification" },
  { from: "Rahul Mehta", subject: "Contract draft", snippet: "I'll send the final contract by Friday, just…", cat: "Professional" },
  { from: "Growth Weekly", subject: "The 12 best tools of the year", snippet: "This week: the tools our readers loved most…", cat: "Newsletter" },
  { from: "Mom", subject: "Sunday lunch?", snippet: "Are you coming home this weekend? Let me know…", cat: "Personal" },
  { from: "Bluepeak", subject: "Your application was received", snippet: "Thanks for applying for UX Designer. Our team…", cat: "Job" },
  { from: "Deal Alerts", subject: "48 hours only: 60% off", snippet: "Don't miss our biggest sale of the season…", cat: "Newsletter" },
  { from: "Ananya Rao", subject: "Photos from the trip", snippet: "Finally sorted the photos! Here's the link…", cat: "Personal", clip: true },
];
const ROW_H = 112;
const BOX = { x: 1060, y: 70, w: 740, h: 940 };

/** How far the inbox has scrolled (in rows), speeding up across the scene */
const flow = (f: number) => 0.06 * f + 0.001 * f * f;

/** New-mail toasts over the inbox: when, where, how many */
const TOASTS = [
  { at: 8, x: 1180, y: 250, n: 38 },
  { at: 30, x: 1500, y: 470, n: 52 },
  { at: 54, x: 1240, y: 690, n: 64 },
  { at: 78, x: 1520, y: 330, n: 81 },
  { at: 100, x: 1200, y: 840, n: 96 },
  { at: 118, x: 1480, y: 600, n: 120 },
];

export function Hook() {
  const f = useCurrentFrame();
  const S = useScene("hook");
  const secondAt = S.word(3);
  const nobodyAt = S.word(5);
  const n = flow(f);
  const speed = flow(f + 1) - flow(f);
  const unread = Math.round(1204 + n * 41);
  const slam = spr(f, secondAt, { damping: 12, stiffness: 230, mass: 0.8 });
  // The count badge kicks each time a row lands
  const kick = 1 + 0.08 * Math.max(0, 1 - (n % 1) * 4);

  return (
    <Shot frames={S.frames} push={0.035}>
      {/* The inbox, turned a little away, filling faster and faster */}
      <div style={{ position: "absolute", inset: 0, perspective: 2400 }}>
        <div
          style={{
            position: "absolute",
            left: BOX.x,
            top: BOX.y,
            width: BOX.w,
            height: BOX.h,
            borderRadius: 28,
            background: UI.surface,
            boxShadow: SHADOW.lift,
            overflow: "hidden",
            transform: `rotateY(${mix(-6, -12, prog(f, 0, 120))}deg) rotateX(3deg) translateX(${mix(60, 0, prog(f, 0, 26))}px)`,
            transformOrigin: "100% 50%",
          }}
        >
          <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: 104, zIndex: 2, display: "flex", alignItems: "center", gap: 18, padding: "0 32px", background: UI.surface, borderBottom: `1px solid ${UI.line}` }}>
            <span style={{ fontSize: 38, fontWeight: 800, letterSpacing: "-0.03em" }}>Inbox</span>
            <span style={{ padding: "6px 18px", borderRadius: 999, background: UI.danger, color: "#fff", fontSize: 28, fontWeight: 800, fontVariantNumeric: "tabular-nums", transform: `scale(${kick})` }}>{unread.toLocaleString("en-US")}</span>
            <span style={{ fontSize: 22, fontWeight: 600, color: UI.muted }}>unread</span>
          </div>
          <div style={{ position: "absolute", left: 0, right: 0, top: 104, bottom: 0, filter: speed > 0.22 ? `blur(${Math.min(1.4, (speed - 0.22) * 4)}px)` : undefined }}>
            {Array.from({ length: 10 }, (_, k) => {
              // Row k from the top: new rows arrive above and push the rest down
              const i = Math.floor(n) - k;
              const r = ROWS[((i % ROWS.length) + ROWS.length) % ROWS.length];
              const y = (k - 1 + (n % 1)) * ROW_H;
              return (
                <div key={k} style={{ position: "absolute", left: 0, right: 0, top: y, height: ROW_H, display: "flex", alignItems: "center", gap: 18, padding: "0 32px", borderBottom: `1px solid ${UI.lineSoft}`, background: k <= 1 ? "#f4f8ff" : UI.surface }}>
                  <span style={{ width: 11, height: 11, borderRadius: 99, background: UI.primary, flexShrink: 0 }} />
                  <Avatar name={r.from} size={54} />
                  <div style={{ display: "flex", flexDirection: "column", gap: 4, minWidth: 0, flex: 1 }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                      <span style={{ fontSize: 24, fontWeight: 800, whiteSpace: "nowrap" }}>{r.from}</span>
                      {r.clip && <Paperclip size={19} color={UI.faint} />}
                      <span style={{ flex: 1 }} />
                      <span style={{ width: 12, height: 12, borderRadius: 99, background: CAT[r.cat].solid }} />
                      <span style={{ fontSize: 18, fontWeight: 600, color: UI.muted }}>now</span>
                    </div>
                    <span style={{ fontSize: 21, fontWeight: 700, color: UI.ink2, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{r.subject}</span>
                    <span style={{ fontSize: 18, color: UI.muted, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{r.snippet}</span>
                  </div>
                </div>
              );
            })}
          </div>
          <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: 180, background: "linear-gradient(180deg, rgba(255,255,255,0) 0%, #ffffff 92%)", zIndex: 2 }} />
        </div>
      </div>

      {/* New-mail toasts popping over the inbox */}
      {TOASTS.map((t) => {
        const o = interpolate(f, [t.at, t.at + 5, t.at + 30, t.at + 38], [0, 1, 1, 0], CLAMP);
        const s = spr(f, t.at, { damping: 13, stiffness: 240 });
        return (
          <div key={t.at} style={{ position: "absolute", left: t.x, top: t.y, opacity: o, transform: `translateY(${mix(20, 0, s) - prog(f, t.at + 26, 12) * 14}px) scale(${mix(0.6, 1, s)})`, display: "flex", alignItems: "center", gap: 10, padding: "12px 20px", borderRadius: 999, background: UI.ink, color: "#fff", boxShadow: SHADOW.soft, fontSize: 22, fontWeight: 800, zIndex: 3 }}>
            <span style={{ width: 10, height: 10, borderRadius: 99, background: "#60a5fa" }} />+{t.n} new
          </div>
        );
      })}

      {/* The headline */}
      <div style={{ position: "absolute", left: 130, top: 290, display: "flex", flexDirection: "column" }}>
        <div style={{ display: "flex", gap: 32, fontSize: 120, fontWeight: 800, letterSpacing: "-0.05em", lineHeight: 1.05 }}>
          {["Email", "is", "a"].map((w, i) => (
            <Word key={w} f={f} at={S.word(i)}>
              {w}
            </Word>
          ))}
        </div>
        <span style={{ display: "inline-block", fontSize: 140, fontWeight: 900, letterSpacing: "-0.055em", lineHeight: 1.05, color: UI.primary, opacity: Math.min(1, slam * 2.5), transform: `scale(${mix(1.35, 1, slam)})`, transformOrigin: "0% 70%", whiteSpace: "nowrap" }}>
          second job.
        </span>
        <div style={{ marginTop: 40, display: "flex", gap: 16, fontSize: 50, fontWeight: 700, letterSpacing: "-0.03em", color: UI.muted }}>
          {["Nobody", "signed", "up", "for", "it."].map((w, i) => (
            <Word key={w} f={f} at={S.word(5 + i)}>
              {w}
            </Word>
          ))}
        </div>
      </div>

      {TOASTS.map((t) => (
        <Sfx key={t.at} at={t.at} name="k-tick_002" volume={0.5} />
      ))}
      {[18, 42, 66, 90, 108, 126].map((at) => (
        <Sfx key={at} at={at} name="tick" volume={0.35} />
      ))}
      <Sfx at={secondAt} name="k-drop_003" volume={0.9} />
      <Sfx at={nobodyAt} name="pop" volume={0.4} />
      <Sfx at={S.frames - 12} name="whoosh" volume={0.5} />
    </Shot>
  );
}
