import { z } from "zod";
import type { AnswerTypeDefinition } from "./types";

const configSchema = z.object({
  reference_value: z.string().regex(/^\d+$/),
  digit_length_min: z.number().int().positive(),
  digit_length_max: z.number().int().positive(),
  prompt_template: z.string().optional(),
}).refine((c) => c.digit_length_max >= c.digit_length_min, {
  message: "digit_length_max must be >= digit_length_min",
});

const paramsSchema = z.object({
  digit_length: z.number().int().positive(),
});

const answerSchema = z.object({
  digits: z.string().regex(/^\d*$/),
});

export type DigitsConfig = z.infer<typeof configSchema>;
export type DigitsParams = z.infer<typeof paramsSchema>;
export type DigitsAnswer = z.infer<typeof answerSchema>;

function randomInt(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

export const numericDigitsDefinition: AnswerTypeDefinition<DigitsConfig, DigitsParams, DigitsAnswer> = {
  code: "numeric_digits",
  configSchema,
  answerSchema,
  generateParams(config) {
    return { digit_length: randomInt(config.digit_length_min, config.digit_length_max) };
  },
  publicConfig() {
    return {};
  },
  formatCorrectAnswer(config, params) {
    return config.reference_value.slice(0, params.digit_length);
  },
  revealAnswer(config) {
    return { text: config.reference_value.slice(0, config.digit_length_max) };
  },
  grade(config, params, answer, mode) {
    const target = config.reference_value.slice(0, params.digit_length);

    // Longest matching prefix — digit memorization fails as a slip at some
    // point, not as scattered independent errors, so prefix match is the
    // right notion of "how close" for precision scoring.
    let matched = 0;
    for (let i = 0; i < target.length; i++) {
      if (answer.digits[i] === target[i]) matched++;
      else break;
    }

    const isCorrect = matched === target.length && answer.digits.length === target.length;

    if (mode === "binary") {
      return { isCorrect, score: isCorrect ? 1 : 0 };
    }

    const score = target.length === 0 ? 1 : matched / target.length;
    return { isCorrect, score };
  },
  formatPrompt(config, params) {
    const template = config.prompt_template ?? "Scrivi le prime {{digit_length}} cifre.";
    return template.replaceAll("{{digit_length}}", String(params.digit_length));
  },
};
