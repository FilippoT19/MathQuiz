import type { ComponentType } from "react";
import type { KeypadProps } from "./types";
import { NumericKeypad } from "./NumericKeypad";
import { DigitsKeypad } from "./DigitsKeypad";
import { UnitCompositionKeypad } from "./UnitCompositionKeypad";
import { ReferenceKeypad } from "./ReferenceKeypad";

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export const keypadRegistry: Record<string, ComponentType<KeypadProps<any>>> = {
  numeric: NumericKeypad,
  numeric_digits: DigitsKeypad,
  unit_composition: UnitCompositionKeypad,
  reference: ReferenceKeypad,
};

export function getKeypadComponent(answerType: string) {
  const component = keypadRegistry[answerType];
  if (!component) {
    throw new Error(`No keypad registered for answer_type: ${answerType}`);
  }
  return component;
}
