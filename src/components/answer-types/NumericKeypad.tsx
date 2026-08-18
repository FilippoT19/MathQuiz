"use client";

import { useState } from "react";
import type { KeypadProps } from "./types";
import type { NumericAnswer } from "@/lib/answer-types/numeric";

const KEYS = ["7", "8", "9", "4", "5", "6", "1", "2", "3", "-", "0", "."] as const;

export function NumericKeypad({ onChange }: KeypadProps<NumericAnswer>) {
  const [display, setDisplay] = useState("");

  function update(next: string) {
    setDisplay(next);
    const parsed = Number(next);
    if (next !== "" && next !== "-" && !Number.isNaN(parsed)) {
      onChange({ value: parsed });
    }
  }

  function press(key: string) {
    if (key === "-") {
      update(display.startsWith("-") ? display.slice(1) : `-${display}`);
      return;
    }
    if (key === "." && display.includes(".")) return;
    update(display + key);
  }

  function backspace() {
    update(display.slice(0, -1));
  }

  return (
    <div className="mx-auto w-full max-w-xs">
      <div className="mb-3 flex h-14 items-center justify-end rounded-lg border border-neutral-300 bg-white px-4 font-mono text-2xl dark:border-neutral-700 dark:bg-neutral-900">
        {display === "" ? <span className="text-neutral-400">0</span> : display}
      </div>
      <div className="grid grid-cols-3 gap-2">
        {KEYS.map((key) => (
          <button
            key={key}
            type="button"
            onClick={() => press(key)}
            className="rounded-lg border border-neutral-200 bg-neutral-50 py-3.5 text-lg font-medium active:bg-neutral-200 dark:border-neutral-800 dark:bg-neutral-900 dark:active:bg-neutral-800"
          >
            {key}
          </button>
        ))}
        <button
          type="button"
          onClick={backspace}
          className="col-span-3 rounded-lg border border-neutral-200 bg-neutral-50 py-3 text-sm font-medium active:bg-neutral-200 dark:border-neutral-800 dark:bg-neutral-900 dark:active:bg-neutral-800"
        >
          ⌫ Cancella
        </button>
      </div>
    </div>
  );
}
