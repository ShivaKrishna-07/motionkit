// "Auto Mail remembers every promise. Who owes you a reply, and what you owe them. The follow-up is already written."
// An email where Rahul promises the contract by Friday: on "remembers" the promise is highlighted and caught.
// Then the board: who owes you, and what you owe, each with its countdown. On "follow-up" a draft to Rahul
// rises and writes itself, ready for you to send.
import { useCurrentFrame } from "remotion";
import { Clock, PenLine, Send, Sparkles } from "lucide-react";
import { SHADOW, UI } from "../theme";
import { GLIDE, mix, prog, spr, typed } from "../../../engine/motion";
import { Sfx, useScene } from "../../../engine/film";
import { Avatar, Badge, Button, MicroLabel, Shot, Word } from "../ui";

type Item = { who: string; when: string; quote: string; due: string; tone: "warn" | "danger" | "primary" };
const OWED: Item[] = [
  { who: "Rahul Mehta", when: "said on Dec 2", quote: "I'll send the contract by Friday.", due: "Due Friday", tone: "warn" },
  { who: "Northwind Labs", when: "said on Dec 4", quote: "We'll get back to you this week.", due: "3 days left", tone: "primary" },
];
const OWE: Item[] = [
  { who: "Maya Chen", when: "you said on Nov 28", quote: "I'll share the deck tomorrow!", due: "1 day late", tone: "danger" },
  { who: "Leo Park", when: "you said on Dec 5", quote: "Will confirm the invoice today.", due: "Due today", tone: "warn" },
];
const DRAFT = "Hi Rahul, just checking in on the contract. Could you send it over by Friday? Thanks!";
const COL_W = 790;

export function Promise() {
  const f = useCurrentFrame();
  const S = useScene("promise");
  const remembersAt = S.word(2);
  const whoAt = S.word(5);
  const whatAt = S.word(10);
  const followAt = S.word(15);
  const writtenAt = S.word(19);

  const mail = spr(f, 0, { damping: 18, stiffness: 150 });
  const mark = prog(f, remembersAt, 14);
  const found = spr(f, remembersAt + 8, { damping: 12, stiffness: 240 });
  const mailOut = prog(f, whoAt - 16, 14, GLIDE);
  const draft = spr(f, followAt - 2, { damping: 19, stiffness: 150 });
  const back = prog(f, followAt - 2, 14);

  return (
    <Shot frames={S.frames}>
      <div style={{ position: "absolute", top: 60, left: 0, right: 0, display: "flex", justifyContent: "center", gap: 26, fontSize: 80, fontWeight: 900, letterSpacing: "-0.05em" }}>
        <Word f={f} at={remembersAt}>Remembers</Word>
        <Word f={f} at={S.word(3)}>every</Word>
        <Word f={f} at={S.word(4)} color={UI.primary}>promise.</Word>
      </div>

      {/* The email with the promise in it */}
      <div style={{ position: "absolute", left: 400, top: 300, width: 1120, borderRadius: 32, background: UI.surface, boxShadow: SHADOW.lift, padding: 44, display: "flex", flexDirection: "column", gap: 24, opacity: Math.min(1, mail * 2) * (1 - mailOut), transform: `translateY(${mix(70, 0, mail) + mailOut * 40}px) scale(${mix(0.94, 1, mail) * mix(1, 0.9, mailOut)})` }}>
        <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
          <Avatar name="Rahul Mehta" size={64} />
          <div style={{ display: "flex", flexDirection: "column", flex: 1 }}>
            <span style={{ fontSize: 30, fontWeight: 800 }}>Rahul Mehta</span>
            <span style={{ fontSize: 21, color: UI.muted }}>Re: Contract · Dec 2</span>
          </div>
        </div>
        <span style={{ fontSize: 44, lineHeight: 1.45, color: UI.ink2 }}>
          Sounds good!{" "}
          <span style={{ fontWeight: 800, color: UI.ink, backgroundImage: `linear-gradient(90deg, ${UI.highlight} 0%, ${UI.highlight} ${mark * 100}%, transparent ${mark * 100}%)`, borderRadius: 8, padding: "2px 6px" }}>I'll send the final contract by Friday.</span> Talk soon.
        </span>
        <div style={{ display: "flex", opacity: Math.min(1, found * 2), transform: `scale(${mix(0.6, 1, found)})`, transformOrigin: "0% 50%" }}>
          <Badge tone="primary" icon={Sparkles} size={24}>
            Promise saved · Due Friday
          </Badge>
        </div>
      </div>

      {/* The board */}
      <div style={{ position: "absolute", left: 150, top: 220, width: 1620, display: "flex", gap: 40, opacity: mix(1, 0.35, back), filter: back > 0.02 ? `blur(${back * 3}px)` : undefined, transform: `scale(${mix(1, 0.97, back)})` }}>
        <Column f={f} title="Owed to you" at={whoAt} items={OWED} color={UI.primary} />
        <Column f={f} title="You owe" at={whatAt} items={OWE} color={UI.ink} />
      </div>

      {/* The follow-up, already written */}
      <div style={{ position: "absolute", left: 400, top: 470, width: 1120, borderRadius: 30, background: UI.surface, boxShadow: `${SHADOW.lift}, 0 0 0 3px ${UI.primary}`, padding: 40, display: "flex", flexDirection: "column", gap: 22, opacity: Math.min(1, draft * 2), transform: `translateY(${mix(500, 0, draft)}px)` }}>
        <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
          <Avatar name="Rahul Mehta" size={52} />
          <span style={{ fontSize: 30, fontWeight: 800 }}>Follow-up to Rahul</span>
          <span style={{ flex: 1 }} />
          <Badge tone="primary" icon={PenLine} size={22}>
            Written for you
          </Badge>
        </div>
        <span style={{ fontSize: 36, lineHeight: 1.45, minHeight: 104, color: UI.ink }}>
          {typed(DRAFT, f, followAt + 4, 0.36)}
          {f < writtenAt + 6 && f >= followAt && <span style={{ display: "inline-block", width: 3, height: 38, marginLeft: 3, background: UI.primary, verticalAlign: "middle" }} />}
        </span>
        <div style={{ display: "flex", gap: 14, opacity: prog(f, writtenAt - 2, 10), transform: `translateY(${mix(14, 0, prog(f, writtenAt - 2, 12))}px)` }}>
          <Button icon={Send} size={24}>
            Review & send
          </Button>
          <Button tone="outline" size={24}>
            Edit
          </Button>
        </div>
      </div>

      <Sfx at={2} name="swoosh" volume={0.45} />
      <Sfx at={remembersAt} name="k-pluck_001" volume={0.8} />
      <Sfx at={remembersAt + 8} name="pop" volume={0.6} />
      <Sfx at={whoAt - 16} name="whoosh" volume={0.4} />
      {[whoAt, whoAt + 8, whatAt + 2, whatAt + 10].map((at) => (
        <Sfx key={at} at={at} name="k-drop_002" volume={0.7} />
      ))}
      <Sfx at={followAt - 2} name="k-maximize_008" volume={0.8} />
      {Array.from({ length: 11 }, (_, i) => (
        <Sfx key={i} at={followAt + 4 + i * 3} name={`key-${(i % 6) + 1}`} volume={0.6} />
      ))}
      <Sfx at={writtenAt - 2} name="k-confirmation_002" volume={0.8} />
      <Sfx at={S.frames - 10} name="whoosh" volume={0.45} />
    </Shot>
  );
}

function Column({ f, title, at, items, color }: { f: number; title: string; at: number; items: Item[]; color: string }) {
  const head = prog(f, at - 2, 12);
  return (
    <div style={{ width: COL_W, display: "flex", flexDirection: "column", gap: 18 }}>
      <div style={{ display: "flex", alignItems: "center", gap: 14, opacity: head, transform: `translateY(${mix(20, 0, head)}px)`, paddingBottom: 6, borderBottom: `3px solid ${color}` }}>
        <MicroLabel size={24} color={color}>
          {title}
        </MicroLabel>
        <span style={{ padding: "2px 12px", borderRadius: 99, background: UI.sunken, fontSize: 20, fontWeight: 800 }}>{items.length}</span>
      </div>
      {items.map((it, i) => {
        const s = spr(f, at + 2 + i * 8, { damping: 16, stiffness: 180 });
        return (
          <div key={it.who} style={{ borderRadius: 24, background: UI.surface, boxShadow: SHADOW.soft, padding: "24px 28px", display: "flex", flexDirection: "column", gap: 14, opacity: Math.min(1, s * 2), transform: `translateY(${mix(50, 0, s)}px) scale(${mix(0.94, 1, s)})` }}>
            <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
              <Avatar name={it.who} size={46} />
              <div style={{ display: "flex", flexDirection: "column", flex: 1 }}>
                <span style={{ fontSize: 24, fontWeight: 800 }}>{it.who}</span>
                <span style={{ fontSize: 17, color: UI.muted }}>{it.when}</span>
              </div>
              <Badge tone={it.tone} icon={Clock} size={20}>
                {it.due}
              </Badge>
            </div>
            <span style={{ fontSize: 28, fontWeight: 600, color: UI.ink2, lineHeight: 1.35 }}>“{it.quote}”</span>
          </div>
        );
      })}
    </div>
  );
}
