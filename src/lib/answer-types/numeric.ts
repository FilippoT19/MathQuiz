import { z } from "zod";
import { clamp01, type AnswerTypeDefinition } from "./types";

const configSchema = z.object({
  correct_value: z.number(),
  tolerance: z.number().min(0),
  precision_full_credit_tolerance: z.number().min(0),
  precision_zero_credit_tolerance: z.number().min(0),
});

const answerSchema = z.object({
  value: z.number(),
});

export type NumericConfig = z.infer<typeof configSchema>;
export type NumericAnswer = z.infer<typeof answerSchema>;
type NumericParams = Record<string, never>;

export const numericDefinition: AnswerTypeDefinition<NumericConfig, NumericParams, NumericAnswer> = {
  code: "numeric",
  configSchema,
  answerSchema,
  generateParams() {
    return {};
  },
  publicConfig() {
    return {};
  },
  formatCorrectAnswer(config) {
    return String(config.correct_value);
  },
  revealAnswer(config) {
    return { text: String(config.correct_value) };
  },
  grade(config, _params, answer, mode) {
    const diff = Math.abs(answer.value - config.correct_value);
    const isCorrect = diff <= config.tolerance;

    if (mode === "binary") {
      return { isCorrect, score: isCorrect ? 1 : 0 };
    }

    const { precision_full_credit_tolerance: full, precision_zero_credit_tolerance: zero } = config;
    let score: number;
    if (diff <= full) score = 1;
    else if (diff >= zero || zero <= full) score = 0;
    else score = 1 - (diff - full) / (zero - full);

    return { isCorrect, score: clamp01(score) };
  },
};
