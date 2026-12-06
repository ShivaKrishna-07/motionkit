// The showcase's voice-over: what motionkit does, one line per scene. Read by Kokoro (free, on this computer):
// node scripts/voice.mjs showcase. For ElevenLabs instead, swap in the commented VOICE (paid).

export const VOICE = { engine: "kokoro", voice: "af_heart", speed: 1.05 };
// export const VOICE = {
//   engine: "elevenlabs",
//   // Eric: smooth, confident, American
//   id: "cjVigY5qzO86Huf0OWal",
//   model: "eleven_multilingual_v2",
//   settings: { stability: 0.42, similarity_boost: 0.8, style: 0.32, use_speaker_boost: true, speed: 1.02 },
// };

export const LINES = [
  { id: "hook", text: "What if every frame of your video was written in code?" },
  { id: "script", text: "Write the script. The voice sets the timing." },
  { id: "beat", text: "Every cut lands on the beat. Every word, right on cue." },
  { id: "product", text: "Rebuild your product's real screens, then bring them to life." },
  { id: "formats", text: "One timeline. Wide, vertical or square." },
  { id: "close", text: "motionkit. Make it move." },
];
