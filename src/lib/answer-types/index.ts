import type { AnswerTypeDefinition } from "./types";
import { numericDefinition } from "./numeric";
import { numericDigitsDefinition } from "./numericDigits";
import { unitCompositionDefinition } from "./unitComposition";
import { referenceDefinition } from "./reference";

export * from "./types";
export * from "./numeric";
export * from "./numericDigits";
export * from "./unitComposition";
export * from "./reference";

// The extensibility seam: adding a new answer type means writing one file
// like the ones above and adding one line here — nothing else in the quiz
// engine references a specific answer type by name.
export const answerTypeRegistry: Record<string, AnswerTypeDefinition> = {
  numeric: numericDefinition,
  numeric_digits: numericDigitsDefinition,
  unit_composition: unitCompositionDefinition,
  reference: referenceDefinition,
};

export function getAnswerTypeDefinition(code: string): AnswerTypeDefinition {
  const definition = answerTypeRegistry[code];
  if (!definition) {
    throw new Error(`Unknown answer_type: ${code}`);
  }
  return definition;
}
