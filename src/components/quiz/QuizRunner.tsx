"use client";

import { useEffect, useMemo, useState } from "react";
import { Latex } from "@/components/Latex";
import { getKeypadComponent } from "@/components/answer-types/registry";
import type { RunnerQuestion, RunnerSession } from "@/lib/quiz/queries";

type SubmitFn = (input: {
  sessionItemId: string;
  answer: unknown;
  timeTakenMs: number | null;
}) => Promise<{ isCorrect: boolean; score: number; correctAnswer: string }>;

type CompleteFn = (sessionId: string) => Promise<void>;

function formatClock(seconds: number): string {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${m}:${String(s).padStart(2, "0")}`;
}

export function QuizRunner({
  session,
  submitAttempt,
  completeQuizSession,
}: {
  session: RunnerSession;
  submitAttempt: SubmitFn;
  completeQuizSession: CompleteFn;
}) {
  const questions = session.questions;
  const firstUnanswered = useMemo(
    () => questions.findIndex((q) => !q.answered),
    [questions]
  );

  const [index, setIndex] = useState(firstUnanswered === -1 ? questions.length - 1 : firstUnanswered);
  const [answer, setAnswer] = useState<unknown>(null);
  const [feedback, setFeedback] = useState<{
    isCorrect: boolean;
    score: number;
    correctAnswer: string;
  } | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [questionStartedAt, setQuestionStartedAt] = useState(() => Date.now());
  const [remainingSeconds, setRemainingSeconds] = useState(session.mode.time_limit_seconds ?? 0);
  const [completing, setCompleting] = useState(false);

  const current: RunnerQuestion | undefined = questions[index];
  const Keypad = current ? getKeypadComponent(current.answerType) : null;

  useEffect(() => {
    if (!session.mode.timed) return;
    if (remainingSeconds <= 0) {
      if (!completing) {
        setCompleting(true);
        completeQuizSession(session.id);
      }
      return;
    }
    const timer = setTimeout(() => setRemainingSeconds((s) => s - 1), 1000);
    return () => clearTimeout(timer);
  }, [session.mode.timed, remainingSeconds, completing, completeQuizSession, session.id]);

  if (questions.every((q) => q.answered) && !feedback) {
    return (
      <div className="px-4 py-8 text-center text-sm text-neutral-500">
        Quiz già completato.
      </div>
    );
  }

  if (!current || !Keypad) return null;

  async function handleConfirm() {
    if (answer === null || submitting) return;
    setSubmitting(true);
    const result = await submitAttempt({
      sessionItemId: current!.sessionItemId,
      answer,
      timeTakenMs: Date.now() - questionStartedAt,
    });
    setFeedback(result);
    setSubmitting(false);
  }

  async function handleNext() {
    if (index >= questions.length - 1) {
      setCompleting(true);
      await completeQuizSession(session.id);
      return;
    }
    setIndex((i) => i + 1);
    setAnswer(null);
    setFeedback(null);
    setQuestionStartedAt(Date.now());
  }

  return (
    <div className="px-4 py-4">
      <div className="mb-4 flex items-center justify-between text-xs text-neutral-500">
        <span>
          Domanda {index + 1} di {questions.length}
        </span>
        {session.mode.timed && (
          <span className={remainingSeconds <= 30 ? "font-semibold text-red-500" : ""}>
            ⏱ {formatClock(remainingSeconds)}
          </span>
        )}
      </div>

      <div className="mb-5 rounded-xl border border-neutral-200 px-4 py-6 text-center dark:border-neutral-800">
        <div className="text-sm font-medium text-neutral-500">{current.title}</div>
        <div className="mt-2 text-2xl">
          <Latex display>{current.latexBody}</Latex>
        </div>
        {current.prompt && <p className="mt-3 text-sm">{current.prompt}</p>}
      </div>

      {feedback ? (
        <div className="space-y-4">
          <div
            className={`rounded-xl border px-4 py-4 text-center ${
              feedback.isCorrect
                ? "border-green-300 bg-green-50 dark:border-green-900 dark:bg-green-950"
                : "border-red-300 bg-red-50 dark:border-red-900 dark:bg-red-950"
            }`}
          >
            <div className="text-lg font-semibold">
              {feedback.isCorrect ? "Corretto ✅" : "Sbagliato ❌"}
            </div>
            {session.mode.scoring_mode === "precision" && (
              <div className="mt-1 text-sm">Punteggio: {Math.round(feedback.score * 100)}%</div>
            )}
            <div className="mt-2 text-sm text-neutral-500">
              Risposta corretta: <span className="font-mono">{feedback.correctAnswer}</span>
            </div>
          </div>
          <button
            type="button"
            onClick={handleNext}
            className="w-full rounded-lg bg-neutral-900 py-3 text-sm font-semibold text-white dark:bg-white dark:text-neutral-900"
          >
            {index >= questions.length - 1 ? "Vedi risultati" : "Prossima domanda"}
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          <Keypad
            key={current.sessionItemId}
            publicConfig={current.publicConfig}
            params={current.params as Record<string, unknown>}
            value={answer}
            onChange={setAnswer}
          />
          <button
            type="button"
            onClick={handleConfirm}
            disabled={answer === null || submitting}
            className="w-full rounded-lg bg-neutral-900 py-3 text-sm font-semibold text-white disabled:opacity-50 dark:bg-white dark:text-neutral-900"
          >
            {submitting ? "Verifica…" : "Conferma risposta"}
          </button>
        </div>
      )}
    </div>
  );
}
