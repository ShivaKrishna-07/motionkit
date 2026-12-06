// The voice-over: one line per beat of the story. The timeline times every scene from these lines (estimated
// until scripts/voice.mjs records them), so write this first. Every claim must be true of the subject.

// Who reads it. Pick one (node scripts/voices.mjs kokoro plays the Kokoro voices; ... elevenlabs lists yours):
//   Kokoro: free, on this computer, good. Voices: af_heart, af_bella, bf_emma, am_michael, am_fenrir, bm_george…
export const VOICE = { engine: "kokoro", voice: "af_heart", speed: 1 };
//   ElevenLabs: paid (about 1 cent per 100 characters), the most natural. voice.mjs shows the cost before --yes.
// export const VOICE = {
//   engine: "elevenlabs",
//   id: "cjVigY5qzO86Huf0OWal", // Eric: smooth, confident, American (elevenlabs.io/app/voice-library)
//   model: "eleven_multilingual_v2",
//   settings: { stability: 0.42, similarity_boost: 0.8, style: 0.32, use_speaker_boost: true, speed: 1.02 },
// };
//   Your own voice: record each line as public/<film>/audio/takes/<lineId>.wav (or .m4a, .mp3); it's cleaned up,
//   levelled and timed word by word.
// export const VOICE = { engine: "own", clean: true };

export const LINES = [
  { id: "title", text: "Say what it does in one line." },
  { id: "close", text: "And the one thing to do next." },
];
