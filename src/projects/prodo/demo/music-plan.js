// The demo film's music, composed in sections that follow the scenes (lengths from the recorded voice):
// a filtered, tense opening under the problems, a hard drop on "Meet Prodo", then a confident streetwear groove.
export const MUSIC_PLAN = {
  positive_global_styles: ["modern hip-hop instrumental", "streetwear brand ad", "punchy 808 bass", "crisp trap hi-hats", "confident swagger", "clean premium production", "95 BPM", "instrumental"],
  negative_global_styles: ["vocals", "lyrics", "rap vocals", "singing", "spoken words", "choir", "muddy mix", "lo-fi hiss"],
  sections: [
    { section_name: "Tension intro", positive_local_styles: ["filtered and muffled beat", "ticking clock percussion", "sparse and tense", "dark minor piano stabs", "slowly building"], negative_local_styles: ["full drums", "bright melody"], duration_ms: 13300, lines: [] },
    { section_name: "Beat drop", positive_local_styles: ["the full beat drops in hard on the first beat", "heavy 808 bass", "crisp hi-hat rolls", "confident and bright", "head-nodding groove"], negative_local_styles: [], duration_ms: 15400, lines: [] },
    { section_name: "Second groove", positive_local_styles: ["adds a catchy melodic synth hook", "momentum building", "claps and snaps"], negative_local_styles: [], duration_ms: 13000, lines: [] },
    { section_name: "Peak", positive_local_styles: ["biggest energy of the track", "full arrangement", "triumphant"], negative_local_styles: [], duration_ms: 5600, lines: [] },
    { section_name: "Outro", positive_local_styles: ["one final big hit on the first beat", "then rings out with reverb", "ending"], negative_local_styles: ["new beat", "drums continuing"], duration_ms: 6200, lines: [] },
  ],
};
