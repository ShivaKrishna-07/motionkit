// Types for timeline.js (plain JS, so the Node scripts can import it too)
export type Word = { word: string; start: number; end: number };
export type Line = { id: string; start: number; end: number; estimated: boolean; words: Word[] };
export type Scene = { id: string; start: number; length: number; lines: Line[]; from: number; frames: number };
export const FPS: number;
export const BEAT: number;
export const TRACK: { drop: number; hit: number; hitBeats: number; phrase: number; end: number };
export const DROP: number;
export const HIT: number;
export const MUSIC_EDIT: { from: number; to: number; at: number }[];
export const SCENES: Scene[];
export const SPOKEN: Line[];
export const TOTAL_SECONDS: number;
export const TOTAL_FRAMES: number;
export function scene(id: string): Scene;
export function beatFrame(k: number): number;
