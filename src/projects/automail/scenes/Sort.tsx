// "Connect Gmail once. Every email is sorted into the right folder, automatically."
// The app's own connect card: the pointer clicks "Sign in with Google" on "once", the card turns into the Inbox
// Sync bar, and emails fly out of it on arcs into six colour-coded folders whose counts climb. "Sorted
// automatically" lands on the last word.
import { useCurrentFrame } from "remotion";
import { Bell, Briefcase, Building2, Check, Heart, Newspaper, Wallet, type LucideIcon } from "lucide-react";
import { CAT, SHADOW, UI, type Cat } from "../theme";
import { mix, prog, spr } from "../../../engine/motion";
import { Sfx, useScene } from "../../../engine/film";
import { ClickRing, Cursor, cursorAt } from "../../../kit/devices";
import { arc, Badge, Button, IconTile, LogoMark, MailChip, MicroLabel, Shot } from "../ui";

const FOLDERS: { cat: Cat; icon: LucideIcon; total: number }[] = [
  { cat: "Professional", icon: Building2, total: 412 },
  { cat: "Personal", icon: Heart, total: 186 },
  { cat: "Notification", icon: Bell, total: 903 },
  { cat: "Finance", icon: Wallet, total: 241 },
  { cat: "Newsletter", icon: Newspaper, total: 548 },
  { cat: "Job", icon: Briefcase, total: 64 },
];
const TILE = { w: 290, h: 280, gap: 22, x: 860, y: 230 };
const tileAt = (i: number) => ({ x: TILE.x + (i % 3) * (TILE.w + TILE.gap), y: TILE.y + Math.floor(i / 3) * (TILE.h + TILE.gap) });

const MAILS: { from: string; subject: string; folder: number }[] = [
  { from: "Maya Chen", subject: "Re: Q3 proposal", folder: 0 },
  { from: "Daily Brew", subject: "5 things to read today", folder: 4 },
  { from: "Bank Alerts", subject: "₹2,140 paid to City Power", folder: 3 },
  { from: "Northwind Labs", subject: "Interview invitation", folder: 5 },
  { from: "Mom", subject: "Sunday lunch?", folder: 1 },
  { from: "Security Alert", subject: "New sign-in on Windows", folder: 2 },
  { from: "Growth Weekly", subject: "The 12 best tools", folder: 4 },
  { from: "Leo Park", subject: "Invoice #2041", folder: 3 },
  { from: "Rahul Mehta", subject: "Contract draft", folder: 0 },
  { from: "Courier", subject: "Your parcel is on the way", folder: 2 },
  { from: "Ananya Rao", subject: "Photos from the trip", folder: 1 },
  { from: "Bluepeak", subject: "Application received", folder: 5 },
  { from: "Deal Alerts", subject: "48 hours only", folder: 4 },
  { from: "Streamly", subject: "Your receipt", folder: 3 },
  { from: "Calendar", subject: "Reminder: team call", folder: 2 },
  { from: "Priya Raman", subject: "Notes from today", folder: 0 },
];
const CARD = { x: 150, y: 250, w: 620, h: 580 };
const FROM = { x: CARD.x + CARD.w - 60, y: CARD.y + 300 };
const FLIGHT = 18;

export function Sort() {
  const f = useCurrentFrame();
  const S = useScene("sort");
  const onceAt = S.word(2);
  const everyAt = S.word(3);
  const autoAt = S.word(11);
  const launch = (k: number) => everyAt - 8 + k * 4.4;

  const card = spr(f, 0, { damping: 18, stiffness: 150 });
  const synced = prog(f, onceAt + 2, 10);
  const fill = prog(f, onceAt + 6, autoAt - onceAt - 6, (t) => t);
  const done = prog(f, autoAt, 10);
  const sorted = prog(f, everyAt + 4, autoAt - everyAt - 4, (t) => 1 - Math.pow(1 - t, 1.6));
  const total = FOLDERS.reduce((a, x) => a + x.total, 0);

  const c = cursorAt(f, [
    { at: 0, x: 1040, y: 1000 },
    { at: onceAt - 14, x: CARD.x + 300, y: CARD.y + 450 },
    { at: onceAt, x: CARD.x + 300, y: CARD.y + 450, click: true },
    { at: onceAt + 30, x: CARD.x + 480, y: 1120 },
  ]);

  return (
    <Shot frames={S.frames}>
      {/* Connect, then Inbox Sync */}
      <div style={{ position: "absolute", left: CARD.x, top: CARD.y, width: CARD.w, height: CARD.h, borderRadius: 30, background: UI.surface, boxShadow: SHADOW.lift, opacity: Math.min(1, card * 2), transform: `translateY(${mix(70, 0, card)}px) scale(${mix(0.94, 1, card) * (1 - 0.03 * Math.max(0, 1 - Math.abs(f - onceAt) / 5))})` }}>
        <div style={{ position: "absolute", inset: 0, padding: 48, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 26, textAlign: "center", opacity: 1 - synced, transform: `translateY(${-synced * 30}px)` }}>
          <LogoMark size={86} />
          <span style={{ fontSize: 50, fontWeight: 800, letterSpacing: "-0.04em" }}>Connect your Gmail</span>
          <span style={{ fontSize: 25, color: UI.muted, lineHeight: 1.45 }}>One click, and Auto Mail sorts every email for you.</span>
          <Button size={27} style={{ marginTop: 14, padding: "20px 34px", borderRadius: 18 }}>
            <span style={{ width: 34, height: 34, borderRadius: 99, background: "#fff", display: "grid", placeItems: "center", color: "#4285f4", fontWeight: 900, fontSize: 22 }}>G</span>
            Sign in with Google
          </Button>
        </div>
        <div style={{ position: "absolute", inset: 0, padding: 48, display: "flex", flexDirection: "column", justifyContent: "center", gap: 26, opacity: synced, transform: `translateY(${(1 - synced) * 30}px)` }}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
            <MicroLabel size={20}>Inbox Sync</MicroLabel>
            <span style={{ display: "flex", alignItems: "center", gap: 10, fontSize: 22, fontWeight: 700, color: done > 0.5 ? UI.success : UI.warn }}>
              <span style={{ width: 12, height: 12, borderRadius: 99, background: done > 0.5 ? "#22c55e" : "#eab308" }} />
              {done > 0.5 ? "Up to date" : `${Math.round(fill * 100)}%`}
            </span>
          </div>
          <span style={{ fontSize: 96, fontWeight: 900, letterSpacing: "-0.05em", fontVariantNumeric: "tabular-nums", lineHeight: 1 }}>{Math.round(total * sorted).toLocaleString("en-US")}</span>
          <span style={{ fontSize: 28, fontWeight: 600, color: UI.muted, marginTop: -10 }}>emails sorted</span>
          <div style={{ height: 16, borderRadius: 99, background: UI.sunken, overflow: "hidden" }}>
            <div style={{ width: `${fill * 100}%`, height: "100%", borderRadius: 99, background: done > 0.5 ? UI.success : UI.ink }} />
          </div>
          <span style={{ fontSize: 22, fontWeight: 600, color: UI.muted }}>{done > 0.5 ? "All caught up." : "Fetching and sorting emails…"}</span>
        </div>
      </div>

      {/* The folders */}
      {FOLDERS.map((x, i) => {
        const p = tileAt(i);
        const s = spr(f, 6 + i * 4, { damping: 17, stiffness: 160 });
        // A bump each time a mail lands here
        const bumps = MAILS.map((m, k) => (m.folder === i ? launch(k) + FLIGHT : null)).filter((a): a is number => a !== null);
        const bump = bumps.reduce((a, at) => a + Math.max(0, 1 - Math.abs(f - at - 2) / 5) * 0.06, 0);
        const lit = bumps.some((at) => f >= at && f < at + 8);
        return (
          <div key={x.cat} style={{ position: "absolute", left: p.x, top: p.y, width: TILE.w, height: TILE.h, borderRadius: 26, background: UI.surface, boxShadow: lit ? `${SHADOW.soft}, 0 0 0 3px ${CAT[x.cat].solid}` : SHADOW.card, padding: 28, display: "flex", flexDirection: "column", gap: 10, opacity: Math.min(1, s * 2), transform: `translateY(${mix(50, 0, s)}px) scale(${mix(0.9, 1, s) + bump})` }}>
            <IconTile icon={x.icon} size={64} fg={CAT[x.cat].fg} bg={CAT[x.cat].bg} radius={18} />
            <span style={{ fontSize: 29, fontWeight: 800, letterSpacing: "-0.02em", marginTop: 10 }}>{x.cat}</span>
            <span style={{ fontSize: 60, fontWeight: 900, letterSpacing: "-0.04em", color: CAT[x.cat].fg, fontVariantNumeric: "tabular-nums", lineHeight: 1 }}>{Math.round(x.total * sorted)}</span>
          </div>
        );
      })}

      {/* Emails flying into their folders */}
      {MAILS.map((m, k) => {
        const t = prog(f, launch(k), FLIGHT, (u) => u * u * (3 - 2 * u));
        if (t <= 0 || t >= 1) return null;
        const p = tileAt(m.folder);
        const at = arc(FROM, { x: p.x + TILE.w / 2, y: p.y + TILE.h / 2 }, t, 140);
        return (
          <div key={k} style={{ position: "absolute", left: at.x - 180, top: at.y - 34, opacity: Math.min(1, t * 6, (1 - t) * 5), transform: `scale(${mix(1, 0.45, t)}) rotate(${mix(-4, 4, t)}deg)`, zIndex: 5 }}>
            <MailChip from={m.from} subject={m.subject} cat={FOLDERS[m.folder].cat} w={360} />
          </div>
        );
      })}

      <div style={{ position: "absolute", left: TILE.x, width: 3 * TILE.w + 2 * TILE.gap, top: 860, display: "flex", justifyContent: "center", opacity: done, transform: `translateY(${mix(24, 0, done)}px) scale(${mix(0.85, 1, spr(f, autoAt, { damping: 12, stiffness: 220 }))})` }}>
        <Badge tone="success" icon={Check} size={36}>
          Sorted automatically
        </Badge>
      </div>

      <Cursor x={c.x} y={c.y} press={c.press} opacity={prog(f, 4, 10) * (1 - prog(f, onceAt + 18, 10))} />
      <ClickRing x={c.x + 6} y={c.y + 4} t={c.ring} />

      <Sfx at={2} name="swoosh" volume={0.4} />
      <Sfx at={onceAt} name="mouse-click" volume={1} />
      <Sfx at={onceAt + 3} name="k-select_003" volume={0.7} />
      {MAILS.map((m, k) => (
        <Sfx key={k} at={launch(k) + FLIGHT} name={k % 3 === 0 ? "pop" : "k-drop_002"} volume={0.55} rate={1 + (m.folder - 2.5) * 0.04} />
      ))}
      <Sfx at={autoAt} name="chime" volume={0.6} />
      <Sfx at={S.frames - 10} name="whoosh" volume={0.45} />
    </Shot>
  );
}
