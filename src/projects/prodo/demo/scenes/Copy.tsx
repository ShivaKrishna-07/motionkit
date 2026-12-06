// 29.1–34.8 s. "See an ad you love? Paste the link. Prodo makes your version." Another brand's ad (kept blurred: it
// isn't ours to show), its link pasted, a beam across, and Comet's own version playing: a real Prodo video made
// from an ad the owner liked (Copy a video).
import { AbsoluteFill, interpolate, Sequence, useCurrentFrame } from "remotion";
import { Video } from "@remotion/media";
import { Check, Link2, Loader2, Play } from "lucide-react";
import { FONT, LIGHT, OUT, UI } from "../../theme";
import { CLAMP, mix, prog, spr, typed } from "../../../../engine/motion";
import { Sfx, useScene } from "../../../../engine/film";
import { asset } from "../../asset";

const LINK = "facebook.com/ads/library/?id=…";
const PHONE = { w: 330, h: 660 };

function Phone({ x, children, label, t }: { x: number; children: React.ReactNode; label: React.ReactNode; t: number }) {
  return (
    <div style={{ position: "absolute", left: x - PHONE.w / 2, top: 230, opacity: Math.min(1, t * 2), transform: `translateY(${mix(120, 0, t)}px) scale(${mix(0.88, 1, t)})` }}>
      <div style={{ display: "flex", justifyContent: "center", marginBottom: 18 }}>{label}</div>
      <div style={{ width: PHONE.w, height: PHONE.h, borderRadius: 50, background: "#0b0c10", padding: 10, boxShadow: "0 50px 100px rgba(21,23,28,0.3)" }}>
        <div style={{ position: "relative", width: PHONE.w - 20, height: PHONE.h - 20, borderRadius: 40, overflow: "hidden", background: "#000" }}>{children}</div>
      </div>
    </div>
  );
}

export function Copy() {
  const f = useCurrentFrame();
  const S = useScene("copy");
  const loveAt = S.word(2);
  const pasteAt = S.word(5);
  const linkAt = S.word(7);
  const prodoAt = S.word(8);
  const versionAt = S.word(11);
  const left = spr(f, 2, { damping: 16, stiffness: 150 });
  const right = spr(f, prodoAt - 2, { damping: 15, stiffness: 160 });
  const beam = prog(f, linkAt + 2, 22, (v) => v);
  const leave = prog(f, S.frames - 9, 9);

  return (
    <AbsoluteFill style={{ fontFamily: FONT, opacity: 1 - leave }}>
      {/* An ad you love (someone else's, so it stays a blur) */}
      <Phone x={470} t={left} label={<span style={{ padding: "9px 18px", borderRadius: 99, background: UI.surface, boxShadow: LIGHT.liftSoft, fontSize: 19, fontWeight: 800, color: UI.ink, opacity: prog(f, loveAt, 8) }}>An ad you love</span>}>
        <div style={{ position: "absolute", inset: 0, background: "linear-gradient(160deg, #4a4f5a 0%, #1d1f25 60%, #0f1013 100%)" }} />
        <div style={{ position: "absolute", left: 40, top: 230, width: 230, height: 110, borderRadius: "60px 80px 20px 30px", background: "#d9dbe0", filter: "blur(14px)", opacity: 0.85 }} />
        <div style={{ position: "absolute", left: 60, top: 420, width: 190, height: 18, borderRadius: 9, background: "#fff", filter: "blur(6px)", opacity: 0.7 }} />
        <div style={{ position: "absolute", left: 60, top: 452, width: 130, height: 14, borderRadius: 7, background: "#fff", filter: "blur(6px)", opacity: 0.5 }} />
        <div style={{ position: "absolute", left: 16, top: 22, display: "flex", alignItems: "center", gap: 8, color: "#fff", fontSize: 13, fontWeight: 700, opacity: 0.85 }}>
          <span style={{ width: 28, height: 28, borderRadius: 99, background: "#8a8f99" }} />
          Sponsored
        </div>
        <div style={{ position: "absolute", left: "50%", top: "50%", width: 64, height: 64, marginLeft: -32, marginTop: -32, borderRadius: 99, background: "rgba(255,255,255,0.85)", display: "grid", placeItems: "center" }}>
          <Play size={26} fill="#15171c" color="#15171c" style={{ marginLeft: 4 }} />
        </div>
      </Phone>

      {/* The link, pasted */}
      <div style={{ position: "absolute", left: 960 - 290, top: 300, width: 580, display: "flex", flexDirection: "column", alignItems: "center", gap: 14, opacity: prog(f, pasteAt - 4, 8), transform: `translateY(${mix(20, 0, prog(f, pasteAt - 4, 10, OUT))}px)` }}>
        <div style={{ width: "100%", display: "flex", alignItems: "center", gap: 12, padding: "18px 22px", borderRadius: 16, background: UI.surface, boxShadow: `${LIGHT.lift}, 0 0 0 3px rgba(47,69,197,0.6)`, fontSize: 22, fontWeight: 700, color: UI.ink }}>
          <Link2 size={24} color={LIGHT.accent} />
          {typed(LINK, f, pasteAt, 0.5) || <span style={{ color: UI.faint }}>Paste a link</span>}
        </div>
        <span style={{ fontSize: 17, fontWeight: 600, color: UI.muted }}>Meta Ad Library, Instagram, TikTok or YouTube</span>
      </div>

      {/* The beam from theirs to yours */}
      <svg width={1920} height={1080} style={{ position: "absolute", inset: 0 }}>
        <defs>
          <linearGradient id="beam" x1="0" x2="1">
            <stop offset="0%" stopColor="#7b8cf5" stopOpacity={0} />
            <stop offset="50%" stopColor="#2f45c5" />
            <stop offset="100%" stopColor="#ff7a59" />
          </linearGradient>
        </defs>
        <path d="M 640 600 C 820 700, 1100 700, 1280 600" fill="none" stroke="url(#beam)" strokeWidth={6} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - beam} opacity={beam > 0 ? 1 : 0} />
        {beam > 0 && beam < 1 && <circle cx={640 + 640 * beam} cy={600 + Math.sin(beam * Math.PI) * 75} r={10} fill="#fff" stroke="#2f45c5" strokeWidth={4} />}
      </svg>
      <div style={{ position: "absolute", left: 960 - 150, top: 700, width: 300, display: "flex", justifyContent: "center", alignItems: "center", gap: 10, fontSize: 19, fontWeight: 800, color: LIGHT.accent, opacity: interpolate(f, [linkAt + 4, linkAt + 10, prodoAt + 4, prodoAt + 10], [0, 1, 1, 0], CLAMP) }}>
        <Loader2 size={22} style={{ transform: `rotate(${f * 12}deg)` }} /> Making your version…
      </div>

      {/* Your version: Comet's real video, made from an ad it liked */}
      <Phone
        x={1450}
        t={right}
        label={
          <span style={{ display: "inline-flex", alignItems: "center", gap: 8, padding: "9px 18px", borderRadius: 99, background: UI.successSoft, color: UI.success, fontSize: 19, fontWeight: 800, boxShadow: LIGHT.liftSoft, opacity: prog(f, versionAt - 2, 8), transform: `scale(${mix(1.3, 1, prog(f, versionAt - 2, 10, OUT))})` }}>
            <Check size={20} strokeWidth={3} /> Your version · Comet
          </span>
        }
      >
        <Sequence from={prodoAt - 2} layout="none">
          <Video src={asset("demo/ffa38c.mp4")} muted objectFit="cover" style={{ width: PHONE.w - 20, height: PHONE.h - 20 }} />
        </Sequence>
      </Phone>

      <Sfx at={2} name="k-maximize_004" volume={0.5} />
      {Array.from({ length: 6 }, (_, i) => (
        <Sfx key={i} at={pasteAt + i * 3} name={`key-${(i % 6) + 1}`} volume={0.5} />
      ))}
      <Sfx at={linkAt + 2} name="riser" volume={0.25} rate={1.6} />
      <Sfx at={prodoAt - 2} name="shutter-modern" volume={0.6} />
      <Sfx at={versionAt - 2} name="chime" volume={0.5} />
    </AbsoluteFill>
  );
}
