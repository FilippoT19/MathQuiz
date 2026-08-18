"use client";

import { useState } from "react";
import { Latex } from "@/components/Latex";

export interface LearnCard {
  itemId: string;
  title: string;
  latexBody: string;
  latex?: string;
  text?: string;
}

export function LearnFlashcards({ cards }: { cards: LearnCard[] }) {
  const [index, setIndex] = useState(0);
  const [revealed, setRevealed] = useState(false);

  if (cards.length === 0) {
    return (
      <p className="px-4 py-8 text-center text-sm text-neutral-500">
        Questa lista non ha ancora elementi.
      </p>
    );
  }

  const card = cards[index];

  function go(delta: number) {
    setIndex((i) => Math.min(Math.max(i + delta, 0), cards.length - 1));
    setRevealed(false);
  }

  return (
    <div className="px-4 py-4">
      <div className="mb-4 text-center text-xs text-neutral-500">
        Card {index + 1} di {cards.length}
      </div>

      <div className="mb-2 text-center text-sm font-medium text-neutral-500">{card.title}</div>
      <div className="mb-4 rounded-xl border border-neutral-200 px-4 py-6 text-center text-2xl dark:border-neutral-800">
        <Latex display>{card.latexBody}</Latex>
      </div>

      {revealed ? (
        <div className="mb-4 rounded-xl border border-green-200 bg-green-50 px-4 py-5 text-center dark:border-green-900 dark:bg-green-950">
          {card.latex ? (
            <div className="text-xl">
              <Latex display>{card.latex}</Latex>
            </div>
          ) : (
            <span className="font-mono text-lg">{card.text}</span>
          )}
        </div>
      ) : (
        <button
          type="button"
          onClick={() => setRevealed(true)}
          className="mb-4 w-full rounded-lg border border-neutral-300 py-3 text-sm font-semibold dark:border-neutral-700"
        >
          Mostra risposta
        </button>
      )}

      <div className="flex gap-2">
        <button
          type="button"
          onClick={() => go(-1)}
          disabled={index === 0}
          className="flex-1 rounded-lg border border-neutral-300 py-2.5 text-sm disabled:opacity-40 dark:border-neutral-700"
        >
          ← Precedente
        </button>
        <button
          type="button"
          onClick={() => go(1)}
          disabled={index === cards.length - 1}
          className="flex-1 rounded-lg bg-neutral-900 py-2.5 text-sm font-semibold text-white disabled:opacity-40 dark:bg-white dark:text-neutral-900"
        >
          Successiva →
        </button>
      </div>
    </div>
  );
}
