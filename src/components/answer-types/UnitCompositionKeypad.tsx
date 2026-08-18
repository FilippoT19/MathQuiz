"use client";

import { useState } from "react";
import type { KeypadProps } from "./types";
import {
  BASE_UNITS,
  formatExponents,
  type BaseUnit,
  type UnitCompositionAnswer,
} from "@/lib/answer-types/unitComposition";

const SUPERSCRIPT: Record<string, string> = {
  "0": "⁰", "1": "¹", "2": "²", "3": "³", "4": "⁴",
  "5": "⁵", "6": "⁶", "7": "⁷", "8": "⁸", "9": "⁹", "-": "⁻",
};

function superscript(n: number): string {
  return String(n).split("").map((c) => SUPERSCRIPT[c] ?? c).join("");
}

export function UnitCompositionKeypad({
  publicConfig,
  value,
  onChange,
}: KeypadProps<UnitCompositionAnswer>) {
  const allowedUnits = (publicConfig.allowed_units as BaseUnit[] | undefined) ?? BASE_UNITS;
  const [mode, setMode] = useState<"multiply" | "divide">("multiply");
  const [exponents, setExponents] = useState<Partial<Record<BaseUnit, number>>>(
    value?.exponents ?? {}
  );

  function apply(unit: BaseUnit) {
    const delta = mode === "multiply" ? 1 : -1;
    const next = { ...exponents, [unit]: (exponents[unit] ?? 0) + delta };
    if (next[unit] === 0) delete next[unit];
    setExponents(next);
    onChange({ exponents: next });
  }

  function reset() {
    setExponents({});
    onChange({ exponents: {} });
  }

  return (
    <div className="mx-auto w-full max-w-sm">
      <div className="mb-3 flex h-14 items-center justify-center rounded-lg border border-neutral-300 bg-white px-4 font-mono text-2xl dark:border-neutral-700 dark:bg-neutral-900">
        {formatExponents(exponents)}
      </div>

      <div className="mb-3 grid grid-cols-2 gap-2">
        <button
          type="button"
          onClick={() => setMode("multiply")}
          className={`rounded-lg py-2.5 text-lg font-semibold ${
            mode === "multiply"
              ? "bg-neutral-900 text-white dark:bg-white dark:text-neutral-900"
              : "border border-neutral-200 bg-neutral-50 dark:border-neutral-800 dark:bg-neutral-900"
          }`}
        >
          ×
        </button>
        <button
          type="button"
          onClick={() => setMode("divide")}
          className={`rounded-lg py-2.5 text-lg font-semibold ${
            mode === "divide"
              ? "bg-neutral-900 text-white dark:bg-white dark:text-neutral-900"
              : "border border-neutral-200 bg-neutral-50 dark:border-neutral-800 dark:bg-neutral-900"
          }`}
        >
          ÷
        </button>
      </div>

      <div className="grid grid-cols-4 gap-2">
        {allowedUnits.map((unit) => (
          <button
            key={unit}
            type="button"
            onClick={() => apply(unit)}
            className="rounded-lg border border-neutral-200 bg-neutral-50 py-3 font-mono text-base font-medium active:bg-neutral-200 dark:border-neutral-800 dark:bg-neutral-900 dark:active:bg-neutral-800"
          >
            {unit}
            {exponents[unit] ? (
              <sup className="ml-0.5">{superscript(exponents[unit]!)}</sup>
            ) : null}
          </button>
        ))}
      </div>

      <button
        type="button"
        onClick={reset}
        className="mt-3 w-full rounded-lg border border-neutral-200 bg-neutral-50 py-2.5 text-sm font-medium active:bg-neutral-200 dark:border-neutral-800 dark:bg-neutral-900 dark:active:bg-neutral-800"
      >
        Azzera
      </button>
    </div>
  );
}
