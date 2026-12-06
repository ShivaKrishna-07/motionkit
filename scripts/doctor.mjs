// Checks what this computer has for making videos and says how to get anything missing. Free.
// Usage: npm run doctor
import { report } from "./lib/check.mjs";

const rows = report();
const optional = ["ElevenLabs key", "Render browser"];
const missing = rows.filter((r) => !r.ok && !optional.includes(r.name));
console.log(missing.length ? `\n${missing.length} thing(s) to set up: run npm run setup, and install ffmpeg if it's listed.` : "\nReady.");
