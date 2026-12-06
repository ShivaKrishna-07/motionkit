// Types for timeline.js (plain JS, so the Node scripts can import it too)
export type Word = { word: string; start: number; end: number };
export type Line = { id: string; start: number; end: number; estimated: boolean; words: Word[] };
export type Scene = { id: string; start: number; length: number; lines: Line[]; from: number; frames: number };
export type VoiceTimings = Record<string, { duration: number; words: Word[]; text?: string }>;
export type ScriptLine = { id: string; text: string };
export type PlanScene = {
  id: string;
  lines?: ([string, number] | [string, "after", number?])[];
  seconds?: number;
  beats?: number;
  tail?: number;
  min?: number;
};
export type Timeline = {
  FPS: number;
  SCENES: Scene[];
  /** Every voice line in film seconds */
  SPOKEN: Line[];
  TOTAL_SECONDS: number;
  TOTAL_FRAMES: number;
  scene: (id: string) => Scene;
  beatFrame: (k: number) => number;
};

export const FPS: number;
export function estimate(text: string): { duration: number; words: Word[]; estimated: true };
export function buildTimeline(o: { plan: PlanScene[]; voice?: VoiceTimings; script?: ScriptLine[]; beat?: number | null; offset?: number }): Timeline;
export function transcriptLines(transcript: { words: Word[] } | Word[], o?: { at?: number; from?: number; pause?: number }): Line[];
