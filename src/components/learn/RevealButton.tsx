"use client";

import { useState } from "react";
import { Latex } from "@/components/Latex";

export function RevealButton({ latex, text }: { latex?: string; text?: string }) {
  const [revealed, setRevealed] = useState(false);

  if (!latex && !text) return null;

  return (
    <div>
      <button
        type="button"
        onClick={() => setRevealed((r) => !r)}
        className="w-full rounded-lg border border-neutral-300 py-2.5 text-sm font-semibold dark:border-neutral-700"
      >
        {revealed ? "Nascondi risposta" : "Mostra risposta (Learn)"}
      </button>
      {revealed && (
        <div className="mt-2 rounded-lg border border-neutral-200 px-4 py-4 text-center dark:border-neutral-800">
          {latex ? (
            <div className="text-xl">
              <Latex display>{latex}</Latex>
            </div>
          ) : (
            <span className="font-mono text-lg">{text}</span>
          )}
        </div>
      )}
    </div>
  );
}
