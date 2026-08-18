"use client";

import { useState } from "react";
import type { KeypadProps } from "./types";
import type { DigitsAnswer } from "@/lib/answer-types/numericDigits";

export function DigitsKeypad({ params, onChange }: KeypadProps<DigitsAnswer>) {
  const digitLength = Number(params.digit_length) || 0;
  const [digits, setDigits] = useState("");

  function update(next: string) {
    if (next.length > digitLength) return;
    setDigits(next);
    onChange({ digits: next });
  }

  return (
    <div className="mx-auto w-full max-w-xs">
      <div className="mb-3 flex flex-wrap justify-center gap-1.5">
        {Array.from({ length: digitLength }).map((_, i) => (
          <div
            key={i}
            className="flex h-11 w-8 items-center justify-center rounded-md border border-neutral-300 font-mono text-lg dark:border-neutral-700"
          >
            {digits[i] ?? ""}
          </div>
        ))}
      </div>
      <div className="grid grid-cols-3 gap-2">
        {["1", "2", "3", "4", "5", "6", "7", "8", "9", "", "0", "⌫"].map((key, i) =>
          key === "" ? (
            <span key={i} />
          ) : (
            <button
              key={i}
              type="button"
              onClick={() => (key === "⌫" ? update(digits.slice(0, -1)) : update(digits + key))}
              className="rounded-lg border border-neutral-200 bg-neutral-50 py-3.5 text-lg font-medium active:bg-neutral-200 dark:border-neutral-800 dark:bg-neutral-900 dark:active:bg-neutral-800"
            >
              {key}
            </button>
          )
        )}
      </div>
    </div>
  );
}
