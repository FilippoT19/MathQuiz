import { z } from "zod";
import type { AnswerTypeDefinition } from "./types";

const configSchema = z.object({
  reference_latex: z.string().min(1),
});

const answerSchema = z.object({
  self_report: z.enum(["know", "dont_know"]),
});

export type ReferenceConfig = z.infer<typeof configSchema>;
export type ReferenceAnswer = z.infer<typeof answerSchema>;
type ReferenceParams = Record<string, never>;

export const referenceDefinition: AnswerTypeDefinition<
  ReferenceConfig,
  ReferenceParams,
  ReferenceAnswer
> = {
  code: "reference",
  configSchema,
  answerSchema,
  generateParams() {
    return {};
  },
  // Exception to the usual "strip the answer key" rule — see the comment on
  // AnswerTypeDefinition.publicConfig. Reveal-then-self-report *is* the
  // question for this type, so there is no separate secret to protect.
  publicConfig(config) {
    return { reference_latex: config.reference_latex };
  },
  // Ignores `mode` on purpose: self-reported recall is inherently binary,
  // so binary and precision scoring collapse to the same result here.
  grade(_config, _params, answer) {
    const isCorrect = answer.self_report === "know";
    return { isCorrect, score: isCorrect ? 1 : 0 };
  },
  formatCorrectAnswer() {
    // The real reveal already happened inside the keypad before grading;
    // this is only shown as plain mono text (not KaTeX) in feedback/results.
    return "(vedi sopra)";
  },
  revealAnswer(config) {
    return { latex: config.reference_latex };
  },
};
