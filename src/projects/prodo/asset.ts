// Prodo's media, voice and music live in public/prodo/ (not committed: see README.md)
import { staticFile } from "remotion";

export const asset = (p: string) => staticFile(`prodo/${p}`);
