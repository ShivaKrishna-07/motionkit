// Minute: stuck on a question, Prep finds the three minutes of a lecture that explain it. The question is marked
// where it hurts; one click and the lecture plays from 1:42:10; the 3:04:12 timeline zooms into that stretch until
// three minutes fill the frame, then pulls back out so the three hours it skipped are plain to see.
import { interpolate, useCurrentFrame } from "remotion";
import { Pause, Play, Volume2 } from "lucide-react";
import { Cursor, cursorAt } from "../../../kit/devices";
import { CLAMP, GLIDE, mix, prog, spr } from "../../../engine/motion";
import { Sfx, useScene } from "../../../engine/film";
import { P, heatOf } from "../theme";
import { Badge, Card, Marker, Ring, Shot, at, sweep } from "../ui";

const LENGTH = 3 * 3600 + 4 * 60 + 12;
const FROM = 3600 + 42 * 60 + 10;
const TO = FROM + 180;
const BAR = { x: 170, w: 1580, y: 880 };

const time = (s: number) => {
  s = Math.max(0, Math.round(s));
  return `${Math.floor(s / 3600)}:${String(Math.floor((s % 3600) / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;
};

/** A frame of the lecture: the board, as the lecturer wrote it */
function Board({ k }: { k: number }) {
  const rows = [
    ["P0", "0 1 0", "7 5 3", "7 4 3"],
    ["P1", "2 0 0", "3 2 2", "1 2 2"],
    ["P2", "3 0 2", "9 0 2", "6 0 0"],
  ];
  return (
    <div style={{ position: "absolute", inset: 0, background: "linear-gradient(160deg, #FBFAF6, #F1EEE6)", fontFamily: P.hand, color: "#1d2b5a", padding: "34px 52px" }}>
      <div style={{ fontSize: 72, fontWeight: 700, lineHeight: 1 }}>Banker&apos;s Algorithm</div>
      <div style={{ fontSize: 44, marginTop: 14 }}>Need = Max − Allocation</div>
      <div style={{ display: "grid", gridTemplateColumns: "90px 190px 190px 190px", rowGap: 6, marginTop: 22, fontSize: 40 }}>
        {["", "Alloc", "Max", "Need"].map((h) => (
          <div key={h} style={{ fontWeight: 700, borderBottom: "2px solid #1d2b5a" }}>
            {h}
          </div>
        ))}
        {rows.map((r, i) =>
          r.map((c, j) => (
            <div key={`${i}${j}`} style={{ opacity: j === 3 ? prog(k, i * 0.25, 0.25, (t) => t) : 1, color: j === 3 ? P.red : undefined }}>
              {c}
            </div>
          )),
        )}
      </div>
    </div>
  );
}

export function Minute() {
  const f = useCurrentFrame();
  const S = useScene("minute");
  const stuck = S.word(0);
  const question = S.word(3);
  const prep = S.word(4);
  const plays = S.word(5);
  const three = S.word(7);
  const minutes = S.word(8);
  const not = S.word(15);
  const hours = S.word(18);

  const cur = cursorAt(f, [
    { at: 0, x: 1500, y: 980 },
    { at: prep, x: 1290, y: 590, click: true },
    { at: prep + 26, x: 1700, y: 1000 },
  ]);
  const curFade = prog(f, question, 8) * (1 - prog(f, prep + 12, 8));

  const stuckPulse = Math.sin(prog(f, stuck, 12) * Math.PI);
  const dock = spr(f, prep + 2, { damping: 20, stiffness: 130 });
  const player = spr(f, plays - 4, { damping: 18, stiffness: 140 });
  const z = prog(f, three - 4, 22, GLIDE) * (1 - prog(f, not - 2, 20, GLIDE));
  const lo = mix(0, FROM - 18, z);
  const hi = mix(LENGTH, TO + 18, z);
  const xOf = (s: number) => BAR.x + ((s - lo) / (hi - lo)) * BAR.w;
  const playing = interpolate(f, [plays, S.frames - 10], [FROM, TO], CLAMP);
  const playT = f < plays ? 0 : playing;
  const barIn = prog(f, plays - 2, 12);
  const strike = prog(f, hours, 9, GLIDE);
  const pill = spr(f, minutes - 2, { damping: 13, stiffness: 220 });
  const segX = xOf(FROM);
  const segW = Math.max(8, xOf(TO) - segX);

  return (
    <Shot frames={S.frames} enter="zoom" exit="whipL" push={0.03}>
      {/* The question */}
      <div style={{ ...at(960, mix(470, 150, dock)), transform: `translate(-50%, -50%) scale(${mix(1, 0.6, dock) * (1 + 0.03 * stuckPulse)})` }}>
        <Card pad={44} radius={24} style={{ width: 1180, boxShadow: P.lift }}>
          <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
            <span style={{ fontSize: 28, fontWeight: 800, color: P.muted }}>Q6 (a)</span>
            <Badge size={22}>10 marks</Badge>
            <Badge size={22} style={{ background: heatOf(7), color: P.ink }}>
              7×
            </Badge>
          </div>
          <div style={{ fontSize: 58, fontWeight: 700, letterSpacing: "-0.03em", lineHeight: 1.15, marginTop: 18 }}>
            Explain <Marker k={sweep(f, question, 11)}>Banker&apos;s algorithm</Marker> with an example.
          </div>
          <div style={{ display: "flex", justifyContent: "flex-end", alignItems: "flex-end", height: mix(86, 0, dock), overflow: "hidden", opacity: 1 - dock }}>
            <div style={{ display: "flex", alignItems: "center", gap: 12, background: P.ink, color: "#fff", borderRadius: 999, padding: "16px 28px", fontSize: 28, fontWeight: 700, transform: `scale(${1 - cur.press * 0.08})` }}>
              <Play size={24} color="#fff" fill="#fff" /> Explain it from a lecture
            </div>
          </div>
        </Card>
      </div>

      {/* The lecture, from the right minute */}
      <div style={{ ...at(960, 532 + mix(500, 0, player)), transform: "translate(-50%, -50%)", opacity: Math.min(1, player * 1.6) }}>
        <Card pad={0} radius={22} style={{ width: 1040, overflow: "hidden", boxShadow: P.lift }}>
          <div style={{ position: "relative", height: 470 }}>
            <Board k={prog(f, minutes, 50, (t) => t)} />
            <div style={{ position: "absolute", right: 24, top: 22 }}>
              <Badge size={24}>Lecture · from {time(FROM)}</Badge>
            </div>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 20, padding: "18px 26px", borderTop: `1px solid ${P.line}` }}>
            {f > plays + 4 ? <Pause size={28} color={P.ink} fill={P.ink} /> : <Play size={28} color={P.ink} fill={P.ink} />}
            <Volume2 size={28} color={P.ink} />
            <div style={{ fontSize: 24, fontWeight: 600, color: P.muted, fontVariantNumeric: "tabular-nums" }}>
              {time(playT)} / {time(LENGTH)}
            </div>
            <div style={{ flex: 1, height: 6, borderRadius: 3, background: P.line, overflow: "hidden" }}>
              <div style={{ width: `${(playT / LENGTH) * 100}%`, height: "100%", background: P.ink }} />
            </div>
          </div>
        </Card>
      </div>

      {/* The whole lecture's timeline, zooming into the three minutes and back out */}
      <div style={{ position: "absolute", inset: 0, opacity: barIn }}>
        <div style={{ ...at(BAR.x, BAR.y - 7), width: BAR.w, height: 14, borderRadius: 7, background: "#E4E0D6" }} />
        {Array.from({ length: 7 }, (_, i) => (i + 1) * 1800).map((s) => {
          const x = xOf(s);
          return x > BAR.x && x < BAR.x + BAR.w ? <div key={s} style={{ ...at(x - 1, BAR.y - 16), width: 2, height: 32, background: "#C9C3B6", opacity: 1 - z }} /> : null;
        })}
        {Array.from({ length: 13 }, (_, i) => FROM - 30 + i * 20).map((s) => {
          const x = xOf(s);
          return x > BAR.x && x < BAR.x + BAR.w ? <div key={s} style={{ ...at(x - 1, BAR.y - 13), width: 2, height: 26, background: "#C9C3B6", opacity: z }} /> : null;
        })}
        <div style={{ ...at(segX, BAR.y - 11 - 4 * z), width: segW, height: 22 + 8 * z, borderRadius: 8, background: P.yellow, transform: `scaleY(${prog(f, plays, 8)})`, boxShadow: `0 0 0 2px ${P.ink}` }} />
        <div style={{ ...at(Math.min(BAR.x + BAR.w, Math.max(BAR.x, xOf(playT))) - 15, BAR.y - 15), width: 30, height: 30, borderRadius: 99, background: P.ink, border: "4px solid #fff", boxShadow: "0 4px 10px rgba(0,0,0,0.25)" }} />
        <div style={{ ...at(segX + segW / 2, BAR.y - 72), transform: `translateX(-50%) scale(${pill})` }}>
          <Badge size={34}>3 min</Badge>
        </div>
        <div style={{ ...at(BAR.x, BAR.y + 26), fontSize: 30, fontWeight: 700, color: P.muted, fontVariantNumeric: "tabular-nums" }}>{time(lo)}</div>
        <div style={{ ...at(BAR.x + BAR.w, BAR.y + 26), transform: "translateX(-100%)", fontSize: 30, fontWeight: 800, color: P.ink, fontVariantNumeric: "tabular-nums" }}>
          <span style={{ position: "relative" }}>
            {time(hi)}
            <span style={{ position: "absolute", left: -6, right: -6, top: "52%", height: 4, background: P.red, transform: `scaleX(${strike})`, transformOrigin: "left center" }} />
          </span>
        </div>
      </div>

      <Cursor x={cur.x} y={cur.y} press={cur.press} opacity={curFade} />
      <Ring x={cur.x} y={cur.y} k={cur.ring} />

      <Sfx at={stuck} name="pop" volume={0.4} />
      <Sfx at={question} name="swoosh" volume={0.35} />
      <Sfx at={prep} name="mouse-click" volume={0.8} />
      <Sfx at={plays - 4} name="k-maximize_008" volume={0.5} />
      <Sfx at={plays} name="whip" volume={0.5} />
      <Sfx at={three - 4} name="swoosh" volume={0.55} />
      <Sfx at={minutes - 2} name="pop" volume={0.55} />
      <Sfx at={not - 2} name="swoosh" volume={0.5} />
      <Sfx at={hours} name="k-click_004" volume={0.7} />
      <Sfx at={S.frames - 12} name="whip" volume={0.45} />
    </Shot>
  );
}
