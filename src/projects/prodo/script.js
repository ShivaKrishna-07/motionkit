// The voice-over, one line per scene. Every claim here is something Prodo really does (see docs/technical.md).
// Shared by the recording script (scripts/voice.mjs) and the video, which times each scene from its line.

export const VOICE = {
  // Eric: smooth, trustworthy, American; a calm launch-film narrator
  id: "cjVigY5qzO86Huf0OWal",
  model: "eleven_multilingual_v2",
  settings: { stability: 0.42, similarity_boost: 0.8, style: 0.32, use_speaker_boost: true, speed: 1.02 },
};

export const LINES = [
  { id: "hook", text: "Every business needs fresh content." },
  { id: "week", text: "Every. Single. Week." },
  { id: "chaos", text: "Ideas. Designs. Captions. Videos. Posting. It never ends." },
  { id: "what", text: "What if your content… just happened?" },
  { id: "meet", text: "Meet Prodo." },
  { id: "website", text: "Start with your website. That's all it needs." },
  { id: "research", text: "Prodo's agents read your site, your socials, and your competitors' ads," },
  { id: "bible", text: "then write your Brand Bible: your voice, your customers, what makes you different." },
  { id: "agents", text: "Then, every week, ten AI agents get to work." },
  { id: "create", text: "They plan your week, write the hooks, and create scroll-stopping ads and videos with your real products." },
  { id: "facts", text: "Every price and every claim comes from your own facts. Nothing made up." },
  { id: "real", text: "Real ads. For real brands." },
  { id: "publish", text: "Approve with one tap, and Prodo posts everywhere you do." },
  { id: "learn", text: "Then it studies what worked, and gets smarter every week." },
  { id: "close", text: "Prodo. Your content team, on autopilot." },
];
