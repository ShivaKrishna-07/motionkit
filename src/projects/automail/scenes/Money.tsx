// "It finds every subscription and bill, and warns you before a free trial charges you."
// Every subscription and bill, found in the inbox and listed with the month's total counting up. On "warns" an
// alert rises: a free trial charges ₹1,299 in 2 days. The pointer clicks "Cancel trial" and the money is saved.
import { useCurrentFrame } from "remotion";
import { BellRing, Check, Receipt, Wallet, X } from "lucide-react";
import { CAT, SHADOW, UI } from "../theme";
import { count, mix, prog, spr } from "../../../engine/motion";
import { Sfx, useScene } from "../../../engine/film";
import { ClickRing, Cursor, cursorAt } from "../../../kit/devices";
import { arc, Badge, Button, IconTile, MailChip, MicroLabel, Shot } from "../ui";

const ROWS = [
  { name: "Sunrise Homes", kind: "Rent", price: "₹18,000", note: "Due Dec 9", color: "#0ea5e9", mail: "Rent reminder for December" },
  { name: "City Power", kind: "Bill", price: "₹2,140", note: "Due Dec 12", color: "#eab308", mail: "Your electricity bill is ready" },
  { name: "Streamly", kind: "Subscription", price: "₹649/mo", note: "Renews Dec 14", color: "#d93025", mail: "Payment receipt" },
  { name: "Orbit Cloud", kind: "Subscription", price: "₹130/mo", note: "Renews Dec 20", color: "#1a73e8", mail: "Your storage plan" },
  { name: "Tunebox", kind: "Subscription", price: "₹119/mo", note: "Renews Dec 22", color: "#16a34a", mail: "Thanks for your payment" },
  { name: "Pixelpro Studio", kind: "Free trial", price: "₹1,299/mo", note: "Trial ends Dec 10", color: "#a855f7", trial: true, mail: "Your free trial has started" },
];
/** Where row i sits on screen, for the receipts flying into it */
const rowY = (i: number) => 386 + i * 88;
const CARD = { x: 150, y: 110, w: 820, h: 860 };
const ALERT = { x: 1040, y: 250, w: 740 };

export function Money() {
  const f = useCurrentFrame();
  const S = useScene("money");
  const findAt = S.word(1);
  const rowAt = (i: number) => S.word(2) + i * 6;
  const warnAt = S.word(7);
  const chargeAt = S.word(13);
  const clickAt = S.word(14) + 2;
  const card = spr(f, 0, { damping: 18, stiffness: 140 });
  const alert = spr(f, warnAt - 2, { damping: 14, stiffness: 170 });
  const saved = prog(f, clickAt + 2, 10);
  const total = count(f, rowAt(0), rowAt(5) - rowAt(0) + 10, 21038);

  const c = cursorAt(f, [
    { at: 0, x: 1700, y: 1100 },
    { at: chargeAt - 6, x: 1700, y: 1100 },
    { at: clickAt, x: ALERT.x + 150, y: ALERT.y + 390, click: true },
    { at: clickAt + 30, x: ALERT.x + 330, y: 1120 },
  ]);

  return (
    <Shot frames={S.frames}>
      <div style={{ position: "absolute", left: CARD.x, top: CARD.y, width: CARD.w, height: CARD.h, borderRadius: 32, background: UI.surface, boxShadow: SHADOW.lift, padding: "40px 44px", display: "flex", flexDirection: "column", gap: 10, opacity: Math.min(1, card * 2), transform: `translateY(${mix(80, 0, card)}px) scale(${mix(0.95, 1, card)})` }}>
        <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
          <IconTile icon={Wallet} size={60} fg={CAT.Finance.fg} bg={CAT.Finance.bg} radius={18} />
          <span style={{ fontSize: 36, fontWeight: 800, letterSpacing: "-0.03em" }}>Subscriptions & bills</span>
        </div>
        <div style={{ display: "flex", alignItems: "baseline", gap: 16, marginTop: 12, marginBottom: 10 }}>
          <span style={{ fontSize: 84, fontWeight: 900, letterSpacing: "-0.05em", fontVariantNumeric: "tabular-nums" }}>₹{Math.round(total).toLocaleString("en-IN")}</span>
          <span style={{ fontSize: 26, fontWeight: 600, color: UI.muted }}>this month</span>
        </div>
        {ROWS.map((r, i) => {
          const t = prog(f, rowAt(i), 12);
          const isTrial = !!r.trial;
          const hot = isTrial ? prog(f, warnAt, 10) * (1 - saved) : 0;
          return (
            <div key={r.name} style={{ display: "flex", alignItems: "center", gap: 18, padding: "14px 16px", borderRadius: 18, background: hot > 0 ? `rgba(254,247,224,${hot})` : saved > 0 && isTrial ? `rgba(230,244,234,${saved})` : "transparent", boxShadow: hot > 0 ? `0 0 0 ${2 * hot}px #f5c451` : undefined, opacity: t, transform: `translateX(${mix(-40, 0, t)}px)` }}>
              <span style={{ width: 50, height: 50, borderRadius: 14, background: r.color, color: "#fff", display: "grid", placeItems: "center", fontSize: 24, fontWeight: 900, flexShrink: 0 }}>{r.name[0]}</span>
              <div style={{ display: "flex", flexDirection: "column", flex: 1 }}>
                <span style={{ fontSize: 25, fontWeight: 800 }}>{r.name}</span>
                <span style={{ fontSize: 18, color: UI.muted }}>{r.kind}</span>
              </div>
              <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-end" }}>
                <span style={{ fontSize: 25, fontWeight: 800, fontVariantNumeric: "tabular-nums", textDecoration: isTrial && saved > 0.5 ? "line-through" : undefined, color: isTrial && saved > 0.5 ? UI.faint : UI.ink }}>{r.price}</span>
                <span style={{ fontSize: 18, fontWeight: isTrial ? 700 : 500, color: isTrial ? (saved > 0.5 ? UI.success : UI.warn) : UI.muted }}>{isTrial && saved > 0.5 ? "Cancelled" : r.note}</span>
              </div>
            </div>
          );
        })}
      </div>

      {/* The warning, then the saving */}
      <div style={{ position: "absolute", left: ALERT.x, top: ALERT.y, width: ALERT.w, borderRadius: 32, background: UI.surface, boxShadow: `${SHADOW.lift}, 0 0 0 3px ${saved > 0.5 ? "#34a853" : "#f5c451"}`, overflow: "hidden", opacity: Math.min(1, alert * 2), transform: `translateX(${mix(120, 0, alert)}px) scale(${mix(0.9, 1, alert) * (1 + 0.03 * Math.max(0, 1 - Math.abs(f - chargeAt - 3) / 6))})` }}>
        <div style={{ padding: "40px 44px", display: "flex", flexDirection: "column", gap: 20, opacity: 1 - saved }}>
          <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
            <IconTile icon={BellRing} size={60} fg={UI.warn} bg={UI.warnSoft} radius={18} />
            <MicroLabel size={20} color={UI.warn}>Heads up</MicroLabel>
          </div>
          <span style={{ fontSize: 52, fontWeight: 900, letterSpacing: "-0.04em", lineHeight: 1.08 }}>Free trial ends in 2 days</span>
          <span style={{ fontSize: 27, lineHeight: 1.45, color: UI.ink2 }}>
            Pixelpro Studio will charge you <b>₹1,299</b> on Dec 10.
          </span>
          <div style={{ display: "flex", gap: 14, marginTop: 8 }}>
            <Button icon={X} size={26} style={{ transform: `scale(${1 - 0.06 * c.press})` }}>
              Cancel trial
            </Button>
            <Button tone="outline" size={26}>
              Keep it
            </Button>
          </div>
        </div>
        <div style={{ position: "absolute", inset: 0, padding: "40px 44px", display: "flex", flexDirection: "column", justifyContent: "center", gap: 18, opacity: saved, transform: `translateY(${mix(30, 0, saved)}px)` }}>
          <span style={{ width: 84, height: 84, borderRadius: 99, background: UI.success, display: "grid", placeItems: "center", transform: `scale(${spr(f, clickAt + 2, { damping: 11, stiffness: 240 })})` }}>
            <Check size={48} color="#fff" strokeWidth={3.4} />
          </span>
          <span style={{ fontSize: 54, fontWeight: 900, letterSpacing: "-0.04em" }}>Trial cancelled</span>
          <span style={{ fontSize: 34, fontWeight: 700, color: UI.success }}>You saved ₹{Math.round(count(f, clickAt + 6, 16, 1299)).toLocaleString("en-IN")}</span>
        </div>
      </div>

      {/* The receipts, flying out of the inbox into their rows */}
      {ROWS.map((r, i) => {
        const t = prog(f, rowAt(i) - 12, 13, (u) => u * u * (3 - 2 * u));
        if (t <= 0 || t >= 1) return null;
        const p = arc({ x: 1410, y: 330 + i * 70 }, { x: CARD.x + 420, y: rowY(i) }, t, 90);
        return (
          <div key={r.name} style={{ position: "absolute", left: p.x - 190, top: p.y - 34, opacity: Math.min(1, t * 5, (1 - t) * 4), transform: `scale(${mix(1, 0.6, t)})`, zIndex: 5 }}>
            <MailChip from={r.name} subject={r.mail} cat="Finance" w={380} />
          </div>
        );
      })}

      <div style={{ position: "absolute", left: ALERT.x, top: ALERT.y + 250, width: ALERT.w, display: "flex", justifyContent: "center", opacity: prog(f, findAt, 12) * (1 - prog(f, warnAt - 6, 8)) }}>
        <Badge tone="primary" icon={Receipt} size={26}>
          Found in your inbox
        </Badge>
      </div>

      <Cursor x={c.x} y={c.y} press={c.press} opacity={prog(f, chargeAt - 6, 8) * (1 - prog(f, clickAt + 22, 8))} />
      <ClickRing x={c.x + 6} y={c.y + 4} t={c.ring} />

      <Sfx at={2} name="swoosh" volume={0.45} />
      {ROWS.map((r, i) => (
        <Sfx key={r.name} at={rowAt(i)} name="k-tick_002" volume={0.7} rate={1 + i * 0.04} />
      ))}
      <Sfx at={warnAt - 2} name="k-bong_001" volume={0.8} />
      <Sfx at={chargeAt + 2} name="k-tick_002" volume={0.6} />
      <Sfx at={clickAt} name="mouse-click" volume={1} />
      <Sfx at={clickAt + 2} name="k-confirmation_002" volume={0.9} />
      <Sfx at={clickAt + 8} name="chime" volume={0.4} />
      <Sfx at={S.frames - 10} name="whoosh" volume={0.45} />
    </Shot>
  );
}
