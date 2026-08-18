import { z } from "zod";
import type { AnswerTypeDefinition } from "./types";

export const BASE_UNITS = ["kg", "m", "s", "A", "K", "mol", "cd"] as const;
export type BaseUnit = (typeof BASE_UNITS)[number];

const exponentMapSchema = z
  .record(z.string(), z.number().int())
  .refine((map) => Object.keys(map).every((k) => (BASE_UNITS as readonly string[]).includes(k)), {
    message: `keys must be one of: ${BASE_UNITS.join(", ")}`,
  });

const configSchema = z.object({
  target_exponents: exponentMapSchema,
  allowed_units: z.array(z.enum(BASE_UNITS)),
});

const answerSchema = z.object({
  exponents: exponentMapSchema,
});

export type UnitCompositionConfig = z.infer<typeof configSchema>;
export type UnitCompositionAnswer = z.infer<typeof answerSchema>;
type UnitCompositionParams = Record<string, never>;

function exponentOf(map: Record<string, number>, unit: BaseUnit): number {
  return map[unit] ?? 0;
}

const SUPERSCRIPT: Record<string, string> = {
  "0": "⁰", "1": "¹", "2": "²", "3": "³", "4": "⁴",
  "5": "⁵", "6": "⁶", "7": "⁷", "8": "⁸", "9": "⁹", "-": "⁻",
};

function superscript(n: number): string {
  return String(n).split("").map((c) => SUPERSCRIPT[c] ?? c).join("");
}

/** Shared by the UnitCompositionKeypad display and post-grading feedback text. */
export function formatExponents(exponents: Partial<Record<BaseUnit, number>>): string {
  const parts = BASE_UNITS.filter((u) => exponents[u]).map((u) => `${u}${superscript(exponents[u]!)}`);
  return parts.length > 0 ? parts.join("·") : "—";
}

export const unitCompositionDefinition: AnswerTypeDefinition<
  UnitCompositionConfig,
  UnitCompositionParams,
  UnitCompositionAnswer
> = {
  code: "unit_composition",
  configSchema,
  answerSchema,
  generateParams() {
    return {};
  },
  publicConfig(config) {
    return { allowed_units: config.allowed_units };
  },
  formatCorrectAnswer(config) {
    return formatExponents(config.target_exponents);
  },
  revealAnswer(config) {
    return { text: formatExponents(config.target_exponents) };
  },
  grade(config, _params, answer, mode) {
    const target = config.target_exponents;
    const submitted = answer.exponents;

    const isCorrect = BASE_UNITS.every((u) => exponentOf(target, u) === exponentOf(submitted, u));

    if (mode === "binary") {
      return { isCorrect, score: isCorrect ? 1 : 0 };
    }

    // Precision: fraction of units (among any unit either side used) that match.
    let matches = 0;
    let total = 0;
    for (const u of BASE_UNITS) {
      const t = exponentOf(target, u);
      const s = exponentOf(submitted, u);
      if (t !== 0 || s !== 0) {
        total++;
        if (t === s) matches++;
      }
    }
    const score = total === 0 ? 1 : matches / total;

    return { isCorrect, score };
  },
};
