"use client";

import { useState, type FormEvent } from "react";
import type { StartQuizInput } from "@/lib/quiz/actions";

const TIME_PRESETS = [5, 10, 15];

export function QuizConfigForm({
  listId,
  itemCount,
  onSubmit,
}: {
  listId: string;
  itemCount: number;
  onSubmit: (input: StartQuizInput) => Promise<void>;
}) {
  const [timed, setTimed] = useState(false);
  const [minutes, setMinutes] = useState(10);
  const [scoringMode, setScoringMode] = useState<"binary" | "precision">("binary");
  const [orderMode, setOrderMode] = useState<"sequential" | "random">("random");
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setSubmitting(true);
    await onSubmit({
      listId,
      timed,
      timeLimitSeconds: timed ? minutes * 60 : null,
      scoringMode,
      orderMode,
    });
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6 px-4 py-4">
      <p className="text-sm text-neutral-500">{itemCount} elementi in questa lista.</p>

      <section>
        <h2 className="mb-2 text-sm font-semibold">Tempo</h2>
        <div className="flex gap-2">
          <ToggleButton active={!timed} onClick={() => setTimed(false)}>
            Senza limite
          </ToggleButton>
          <ToggleButton active={timed} onClick={() => setTimed(true)}>
            A tempo
          </ToggleButton>
        </div>
        {timed && (
          <div className="mt-2 flex gap-2">
            {TIME_PRESETS.map((m) => (
              <ToggleButton key={m} active={minutes === m} onClick={() => setMinutes(m)}>
                {m} min
              </ToggleButton>
            ))}
          </div>
        )}
      </section>

      <section>
        <h2 className="mb-2 text-sm font-semibold">Punteggio</h2>
        <div className="flex gap-2">
          <ToggleButton active={scoringMode === "binary"} onClick={() => setScoringMode("binary")}>
            Corretto / errato
          </ToggleButton>
          <ToggleButton
            active={scoringMode === "precision"}
            onClick={() => setScoringMode("precision")}
          >
            Precisione
          </ToggleButton>
        </div>
      </section>

      <section>
        <h2 className="mb-2 text-sm font-semibold">Ordine domande</h2>
        <div className="flex gap-2">
          <ToggleButton active={orderMode === "random"} onClick={() => setOrderMode("random")}>
            Casuale
          </ToggleButton>
          <ToggleButton
            active={orderMode === "sequential"}
            onClick={() => setOrderMode("sequential")}
          >
            In ordine
          </ToggleButton>
        </div>
      </section>

      <button
        type="submit"
        disabled={submitting}
        className="w-full rounded-lg bg-neutral-900 py-3 text-sm font-semibold text-white disabled:opacity-50 dark:bg-white dark:text-neutral-900"
      >
        {submitting ? "Avvio…" : "Inizia quiz"}
      </button>
    </form>
  );
}

function ToggleButton({
  active,
  onClick,
  children,
}: {
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`flex-1 rounded-lg py-2.5 text-sm font-medium ${
        active
          ? "bg-neutral-900 text-white dark:bg-white dark:text-neutral-900"
          : "border border-neutral-300 dark:border-neutral-700"
      }`}
    >
      {children}
    </button>
  );
}
