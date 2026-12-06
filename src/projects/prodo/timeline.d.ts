// Types for timeline.js (plain JS, so the Node scripts can import it too)
export type Word = { word: string; start: number; end: number };
export type Line = { id: string; start: number; end: number; words: Word[] };
export type Scene = { id: string; start: number; length: number; lines: Line[]; from: number; frames: number };
export const FPS: number;
export const BEAT: number;
export const BAR: number;
export const FILE: { drop: number; hit: number; end: number };
export const FIRST: number;
export const DROP: number;
export const HIT: number;
export const MUSIC_EDIT: { from: number; to: number; at: number }[];
export const SCENES: Scene[];
export const TOTAL_SECONDS: number;
export const TOTAL_FRAMES: number;
export function scene(id: string): Scene;
export const MUSIC: { name: string; ms: number }[];
