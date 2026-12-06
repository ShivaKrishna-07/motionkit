// The demo film's voice-over: the problem, the turn, what Prodo does, the proof (Comet). Every claim is something
// Prodo really does (docs/technical.md). Recorded by: node scripts/voice.mjs prodo/demo
export const VOICE = {
  // Sarah: mature, reassuring, confident; a different narrator from the launch film
  id: "EXAVITQu4vr4xnSDxMaL",
  model: "eleven_multilingual_v2",
  settings: { stability: 0.45, similarity_boost: 0.8, style: 0.35, use_speaker_boost: true, speed: 1.0 },
};

export const LINES = [
  { id: "blank", text: "This is the hardest screen in business." },
  { id: "time", text: "No time to fill it." },
  { id: "agency", text: "Agencies cost a fortune." },
  { id: "generic", text: "And AI tools? The same generic posts as everyone else." },
  { id: "meet", text: "Meet Prodo." },
  { id: "learns", text: "Give it your website. It learns your products, your style, and your competitors." },
  { id: "week", text: "Then every week, it plans your posts, makes real ads and videos, and posts them for you." },
  { id: "copy", text: "See an ad you love? Paste the link. Prodo makes your version." },
  { id: "facts", text: "Every price is real. Nothing is made up." },
  { id: "smart", text: "It learns what works, and never goes over your budget." },
  { id: "comet", text: "These are real Comet posts. Every one made by Prodo." },
  { id: "close", text: "Prodo. Your social media, on full autopilot." },
];
