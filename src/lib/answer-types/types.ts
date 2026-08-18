import type { z } from "zod";

export type ScoringMode = "binary" | "precision";

export interface GradeResult {
  isCorrect: boolean;
  score: number; // 0..1
}

// TConfig/TParams/TAnswer are intentionally left as `any` at the registry
// boundary (see index.ts) — each concrete definition below is fully typed,
// but the registry has to erase those types to hold heterogeneous entries
// keyed by answer_type code.
export interface AnswerTypeDefinition<TConfig = any, TParams = any, TAnswer = any> {
  code: string;
  configSchema: z.ZodType<TConfig>;
  answerSchema: z.ZodType<TAnswer>;
  /** Called once, server-side, when a quiz session is created. */
  generateParams(config: TConfig): TParams;
  /** Called server-side on submission. Pure — no I/O. */
  grade(config: TConfig, params: TParams, answer: TAnswer, mode: ScoringMode): GradeResult;
  /** Renders the question prompt shown above the LaTeX, if the type needs one. */
  formatPrompt?(config: TConfig, params: TParams): string;
  /** Human-readable correct answer, safe to reveal only after grading. */
  formatCorrectAnswer(config: TConfig, params: TParams): string;
  /**
   * Strips the correct-answer fields out of `answer_config` for whatever the
   * keypad needs to render (e.g. `allowed_units`). The full config contains
   * the answer key, so the server must never send it to the client while a
   * question is active — only this projection is sent to the quiz runner.
   *
   * Deliberate exception: `reference` returns the answer key itself here,
   * because for that type the reveal-then-self-report interaction *is* the
   * question — there is no separate secret to protect, unlike every other
   * type where a number must stay server-side until graded.
   */
  publicConfig(config: TConfig): Record<string, unknown>;
  /**
   * A canonical, always-safe-to-show answer for the "Learn" feature — item
   * detail pages and list flashcard mode, outside any quiz session. Unlike
   * `formatCorrectAnswer`, this has no `params` (no quiz session exists yet),
   * so parametrized types show their broadest/most complete form instead of
   * a session-specific instance.
   */
  revealAnswer(config: TConfig): { latex?: string; text?: string };
}

export function clamp01(value: number): number {
  return Math.min(1, Math.max(0, value));
}
