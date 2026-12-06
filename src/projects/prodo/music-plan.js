// Version 1's music, composed in sections that follow its timeline (MUSIC in timeline.js): a ticking tension
// intro, a breakdown riser, the drop on the logo, the build, the anthem lift, a groove and a final hit.
import { MUSIC } from "./timeline.js";

const LOCAL = {
  "Tension intro": [["ticking hi-hats", "pulsing muted synth", "rising tension", "sparse and urgent", "building energy", "clock-like rhythmic pulse"], ["full drum kit", "big melody"]],
  "Breakdown riser": [["sudden drop to near silence", "airy pad", "reverse cymbal riser", "suspense", "white noise sweep building up into a drop"], ["drums", "bass"]],
  "Drop and main groove": [["huge impact on the very first beat", "full energetic drop", "four on the floor kick", "bright plucky synth lead", "uplifting chords", "driving and confident"], []],
  Build: [["layers building up", "arpeggiated synths", "momentum increasing", "claps on 2 and 4", "tension and release"], []],
  "Anthem lift": [["biggest energy of the track", "anthemic synth chords", "euphoric", "wide stereo", "soaring lead"], []],
  Groove: [["steady confident groove", "slightly lighter arrangement", "bouncy bassline"], []],
  Finale: [["one final big hit on the first beat", "resolving chord", "ring out with a long reverb tail", "ending"], ["new beat", "drums continuing"]],
};

export const MUSIC_PLAN = {
  positive_global_styles: ["modern tech product launch film", "uplifting electronic", "clean polished production", "punchy tight drums", "bright synth plucks", "warm sub bass", "confident and optimistic", "cinematic", "instrumental", "great production quality"],
  negative_global_styles: ["vocals", "lyrics", "singing", "spoken words", "choir", "lo-fi", "distorted guitar", "muddy mix"],
  sections: MUSIC.map((m) => ({ section_name: m.name, positive_local_styles: LOCAL[m.name][0], negative_local_styles: LOCAL[m.name][1], duration_ms: m.ms, lines: [] })),
};
