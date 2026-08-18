"use client";

import { useState } from "react";
import { Latex } from "@/components/Latex";
import type { KeypadProps } from "./types";
import type { ReferenceAnswer } from "@/lib/answer-types/reference";

export function ReferenceKeypad({ publicConfig, value, onChange }: KeypadProps<ReferenceAnswer>) {
  const [revealed, setRevealed] = useState(false);
  const referenceLatex = String(publicConfig.reference_latex ?? "");

  if (!revealed) {
    return (
      <button
        type="button"
        onClick={() => setRevealed(true)}
        className="w-full rounded-lg border border-neutral-300 py-3.5 text-sm font-semibold dark:border-neutral-700"
      >
        Mostra risposta
      </button>
    );
  }

  return (
    <div className="space-y-4">
      <div className="rounded-xl border border-neutral-200 px-4 py-5 text-center text-xl dark:border-neutral-800">
        <Latex display>{referenceLatex}</Latex>
      </div>
      <p className="text-center text-sm text-neutral-500">La sapevi?</p>
      <div className="grid grid-cols-2 gap-2">
        <button
          type="button"
          onClick={() => onChange({ self_report: "dont_know" })}
          className={`rounded-lg py-3 text-sm font-medium ${
            value?.self_report === "dont_know"
              ? "border border-red-400 bg-red-50 text-red-700 dark:border-red-800 dark:bg-red-950 dark:text-red-300"
              : "border border-neutral-200 dark:border-neutral-800"
          }`}
        >
          Non la sapevo
        </button>
        <button
          type="button"
          onClick={() => onChange({ self_report: "know" })}
          className={`rounded-lg py-3 text-sm font-medium ${
            value?.self_report === "know"
              ? "border border-green-400 bg-green-50 text-green-700 dark:border-green-800 dark:bg-green-950 dark:text-green-300"
              : "border border-neutral-200 dark:border-neutral-800"
          }`}
        >
          La sapevo
        </button>
      </div>
    </div>
  );
}
