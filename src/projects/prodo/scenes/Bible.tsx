// 24.1–28.9 s. "…then write your Brand Bible: your voice, your customers, what makes you different."
// Royal Gypsy's real Bible (positioning, tone, personas, pillars) writes itself, every statement with its
// sources, and is approved with one click.
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { BookOpen, Check } from "lucide-react";
import { FONT, GLIDE, OUT, SHADOW, UI } from "../theme";
import { both, CLAMP, css, enter, exit, mix, prog, spr, Stage } from "../../../engine/motion";
import { Sfx, useScene } from "../../../engine/film";
import { Badge, Button, ClickRing, Cursor, IconTile } from "../ui/kit";

const POSITIONING = "Bohemian luxury for women and men who want flowing clothes with meaning, from a beach hut to a black-tie party.".split(" ");
/** Words 8–11: "flowing clothes with meaning," get the marker on "what makes you different" */
const MARKED = [8, 9, 10, 11];
const TONE = [
  { name: "Bold", value: 70 },
  { name: "Formal", value: 30 },
  { name: "Playful", value: 55 },
  { name: "Technical", value: 10 },
];
const PERSONAS = [
  { name: "The boho traveller", line: "Flowing dresses for summer, holidays and every day", color: "#81a2d0", initials: "BT" },
  { name: "The evening statement dresser", line: "Parties and celebrations, distinctive silhouettes", color: "#b74737", initials: "ES" },
  { name: "The meaningful-layer seeker", line: "Expressive, relaxed layers that carry a symbol", color: "#a39161", initials: "MS" },
];
const PILLARS = [
  { name: "One piece, more possibilities", share: 30 },
  { name: "Wear the symbol", share: 25 },
  { name: "Find your Royal Gypsy piece", share: 25 },
  { name: "The Royal Gypsy world", share: 20 },
];

const W = 1300;
const H = 800;
const APPROVE = { x: 1193, y: 52 };

function Label({ children, at, f }: { children: string; at: number; f: number }) {
  const t = prog(f, at, 10);
  return <span style={{ fontSize: 13, fontWeight: 800, letterSpacing: "0.1em", color: UI.faint, opacity: t, transform: `translateY(${mix(8, 0, t)}px)`, display: "block" }}>{children}</span>;
}

export function Bible() {
  const f = useCurrentFrame();
  const S = useScene("bible");
  const posAt = S.word(3);
  const voiceAt = S.word(6);
  const customersAt = S.word(8);
  const pillarsAt = S.word(9);
  const differentAt = S.word(12);
  const moveAt = S.end() - 14;
  const pressAt = moveAt + 15;
  const approved = f >= pressAt + 2;

  // An Apple-style rise: tilted back and low, settling flat
  const r = prog(f, 0, 30, OUT);
  const leave = exit(f, S.frames, { dur: 10, y: -50 });

  const m = prog(f, moveAt, 15, GLIDE);
  const cx = mix(1240, APPROVE.x + 8, m) + Math.sin(m * Math.PI) * 50;
  const cy = mix(700, APPROVE.y + 6, m);
  const press = interpolate(f, [pressAt, pressAt + 3, pressAt + 8], [0, 1, 0], CLAMP);
  const shine = prog(f, pressAt + 2, 22);

  return (
    <AbsoluteFill style={{ fontFamily: FONT }}>
      <Stage rx={mix(30, 5, r)} ry={interpolate(f, [0, S.frames], [-5, 3])} y={mix(300, 0, r) + 10} scale={mix(0.84, 1, r) * interpolate(f, [0, S.frames], [1, 1.035])}>
        <div style={{ position: "absolute", left: (1920 - W) / 2, top: (1080 - H) / 2, width: W, height: H, background: UI.surface, borderRadius: 22, boxShadow: SHADOW.float, overflow: "hidden", color: UI.ink, opacity: Math.min(1, r * 2) * leave.opacity, filter: leave.blur > 0.05 ? `blur(${leave.blur}px)` : undefined }}>
          {/* Header */}
          <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: 104, display: "flex", alignItems: "center", gap: 16, padding: "0 32px", borderBottom: `1px solid ${UI.line}` }}>
            <IconTile icon={BookOpen} size={54} />
            <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
              <span style={{ fontSize: 32, fontWeight: 800, letterSpacing: "-0.03em" }}>Brand Bible</span>
              <span style={{ fontSize: 16, color: UI.muted }}>Royal Gypsy · Version 1 · written by the Brand Strategist</span>
            </div>
            <div style={{ flex: 1 }} />
            <Badge tone={approved ? "success" : "warn"} icon={approved ? Check : undefined} size={15}>
              {approved ? "Approved" : "Draft"}
            </Badge>
            <div style={{ width: 150, height: 50, transform: `scale(${1 - press * 0.05})` }}>
              <Button tone={approved ? "success" : "primary"} icon={Check} style={{ width: "100%", height: "100%", fontSize: 17 }}>
                {approved ? "Approved" : "Approve"}
              </Button>
            </div>
          </div>

          {/* Positioning */}
          <div style={{ position: "absolute", left: 40, top: 138, width: 640 }}>
            <Label at={posAt - 2} f={f}>POSITIONING</Label>
            <p style={{ margin: "12px 0 0", fontSize: 25, fontWeight: 650, lineHeight: 1.45, letterSpacing: "-0.01em" }}>
              {POSITIONING.map((w, i) => {
                const t = prog(f, posAt + i * 1.6, 8);
                const mark = MARKED.includes(i) ? prog(f, differentAt - 2 + (i - 8) * 3, 6, OUT) : 0;
                return (
                  <span key={i} style={{ opacity: t, filter: t < 0.99 ? `blur(${(1 - t) * 5}px)` : undefined, backgroundImage: "linear-gradient(transparent 52%, rgba(47,69,197,0.22) 52%)", backgroundRepeat: "no-repeat", backgroundSize: `${mark * 100}% 100%` }}>
                    {w}{" "}
                  </span>
                );
              })}
            </p>
            <div style={{ display: "flex", gap: 6, marginTop: 10, opacity: prog(f, differentAt + 8, 8) }}>
              <span style={{ fontSize: 13, color: UI.faint, fontWeight: 600, marginRight: 4 }}>Sources</span>
              {["Your answers", "Your website", "Holly"].map((s) => (
                <Badge key={s} tone="primary" size={12}>{s}</Badge>
              ))}
            </div>
          </div>

          {/* Voice and tone */}
          <div style={{ position: "absolute", left: 40, top: 412, width: 640 }}>
            <Label at={voiceAt - 2} f={f}>VOICE &amp; TONE</Label>
            <p style={{ margin: "10px 0 18px", fontSize: 19, color: UI.inkSoft, opacity: prog(f, voiceAt, 10) }}>Casual, bold and simple, with a little playfulness.</p>
            {TONE.map((t, i) => {
              const fill = prog(f, voiceAt + 3 + i * 4, 18, OUT);
              return (
                <div key={t.name} style={{ display: "flex", alignItems: "center", gap: 14, height: 40, opacity: prog(f, voiceAt + i * 3, 8) }}>
                  <span style={{ width: 100, fontSize: 16, fontWeight: 650 }}>{t.name}</span>
                  <div style={{ position: "relative", width: 420, height: 8, borderRadius: 99, background: UI.sunken, border: `1px solid ${UI.line}` }}>
                    <div style={{ width: `${t.value * fill}%`, height: "100%", borderRadius: 99, background: UI.primary }} />
                    <div style={{ position: "absolute", left: `calc(${t.value * fill}% - 9px)`, top: -6, width: 18, height: 18, borderRadius: 99, background: "#fff", border: `3px solid ${UI.primary}` }} />
                  </div>
                  <span style={{ fontSize: 15, fontWeight: 700, color: UI.muted, fontVariantNumeric: "tabular-nums" }}>{Math.round(t.value * fill)}</span>
                </div>
              );
            })}
          </div>

          {/* Personas */}
          <div style={{ position: "absolute", left: 740, top: 138, width: 520 }}>
            <Label at={customersAt - 2} f={f}>PERSONAS</Label>
            <div style={{ display: "flex", flexDirection: "column", gap: 12, marginTop: 14 }}>
              {PERSONAS.map((p, i) => {
                const look = enter(f, customersAt + i * 5, { y: 20, dur: 12 });
                return (
                  <div key={p.name} style={{ display: "flex", alignItems: "center", gap: 14, padding: "12px 14px", borderRadius: 14, border: `1px solid ${UI.line}`, background: UI.sunken, ...css(look) }}>
                    <span style={{ width: 48, height: 48, borderRadius: 99, background: p.color, color: "#fff", display: "grid", placeItems: "center", fontWeight: 800, fontSize: 17 }}>{p.initials}</span>
                    <div style={{ display: "flex", flexDirection: "column", gap: 3 }}>
                      <span style={{ fontSize: 18, fontWeight: 700 }}>{p.name}</span>
                      <span style={{ fontSize: 14, color: UI.muted }}>{p.line}</span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Content pillars */}
          <div style={{ position: "absolute", left: 740, top: 470, width: 520 }}>
            <Label at={pillarsAt - 2} f={f}>CONTENT PILLARS</Label>
            <div style={{ display: "flex", flexDirection: "column", gap: 14, marginTop: 16 }}>
              {PILLARS.map((p, i) => {
                const fill = prog(f, pillarsAt + i * 4, 16, OUT);
                return (
                  <div key={p.name} style={{ display: "flex", flexDirection: "column", gap: 6, opacity: prog(f, pillarsAt + i * 4, 8) }}>
                    <div style={{ display: "flex", justifyContent: "space-between", fontSize: 15, fontWeight: 650 }}>
                      <span>{p.name}</span>
                      <span style={{ color: UI.muted, fontVariantNumeric: "tabular-nums" }}>{Math.round(p.share * fill)}%</span>
                    </div>
                    <div style={{ height: 8, borderRadius: 99, background: UI.sunken }}>
                      <div style={{ width: `${p.share * 3 * fill}%`, height: "100%", borderRadius: 99, background: `linear-gradient(90deg, ${UI.primary}, #7b8cf5)` }} />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* A sheen across the page when it's approved */}
          {shine > 0 && shine < 1 && (
            <div style={{ position: "absolute", inset: 0, background: `linear-gradient(105deg, transparent ${shine * 140 - 30}%, rgba(27,110,69,0.12) ${shine * 140 - 15}%, transparent ${shine * 140}%)` }} />
          )}
          <ClickRing x={APPROVE.x} y={APPROVE.y} t={prog(f, pressAt + 1, 14)} />
          <Cursor x={cx} y={cy} press={press} opacity={prog(f, moveAt - 3, 6) * (1 - prog(f, S.frames - 6, 6))} />
        </div>
      </Stage>

      <Sfx at={0} name="k-maximize_008" volume={0.4} />
      <Sfx at={voiceAt} name="k-select_003" volume={0.3} />
      {TONE.map((_, i) => (
        <Sfx key={i} at={voiceAt + 3 + i * 4} name="tick" volume={0.14} />
      ))}
      <Sfx at={customersAt} name="pop" volume={0.35} />
      <Sfx at={pillarsAt} name="k-pluck_001" volume={0.3} />
      <Sfx at={differentAt - 2} name="k-scroll_003" volume={0.3} />
      <Sfx at={pressAt} name="mouse-click" volume={0.7} />
      <Sfx at={pressAt + 2} name="chime" volume={0.45} />
      <Sfx at={pressAt + 2} name="shimmer" volume={0.22} />
    </AbsoluteFill>
  );
}
