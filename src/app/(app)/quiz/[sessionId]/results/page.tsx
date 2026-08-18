import Link from "next/link";
import { AppHeader } from "@/components/layout/AppHeader";
import { Latex } from "@/components/Latex";
import { getSessionResults } from "@/lib/quiz/queries";

export default async function QuizResultsPage({
  params,
}: {
  params: Promise<{ sessionId: string }>;
}) {
  const { sessionId } = await params;
  const results = await getSessionResults(sessionId);

  const total = results.questions.length;
  const correctCount = results.questions.filter((q) => q.isCorrect).length;
  const avgScore = total ? results.questions.reduce((s, q) => s + q.score, 0) / total : 0;
  const avgTime = total
    ? results.questions.reduce((s, q) => s + (q.timeTakenMs ?? 0), 0) / total / 1000
    : 0;

  return (
    <div>
      <AppHeader title="Risultati" />
      <div className="space-y-5 px-4 py-4">
        <div className="grid grid-cols-3 gap-3">
          <SummaryStat label="Corrette" value={`${correctCount}/${total}`} />
          <SummaryStat label="Punteggio medio" value={`${Math.round(avgScore * 100)}%`} />
          <SummaryStat label="Tempo medio" value={`${avgTime.toFixed(1)}s`} />
        </div>

        <ul className="space-y-2">
          {results.questions.map((q) => (
            <li
              key={q.sessionItemId}
              className={`rounded-xl border px-4 py-3 ${
                q.isCorrect
                  ? "border-green-200 dark:border-green-900"
                  : "border-red-200 dark:border-red-900"
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium">{q.title}</span>
                <span className="text-xs text-neutral-500">
                  {q.isCorrect ? "✅" : "❌"} {Math.round(q.score * 100)}%
                </span>
              </div>
              <div className="mt-1 text-lg">
                <Latex>{q.latexBody}</Latex>
              </div>
              <div className="mt-1 text-xs text-neutral-500">
                Risposta corretta: <span className="font-mono">{q.correctAnswer}</span>
                {q.timeTakenMs != null && ` · ${(q.timeTakenMs / 1000).toFixed(1)}s`}
              </div>
            </li>
          ))}
        </ul>

        <div className="flex gap-2 pt-2">
          <Link
            href="/dashboard"
            className="flex-1 rounded-lg border border-neutral-300 py-2.5 text-center text-sm dark:border-neutral-700"
          >
            Dashboard
          </Link>
          <Link
            href="/lists"
            className="flex-1 rounded-lg bg-neutral-900 py-2.5 text-center text-sm font-semibold text-white dark:bg-white dark:text-neutral-900"
          >
            Nuovo quiz
          </Link>
        </div>
      </div>
    </div>
  );
}

function SummaryStat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-xl border border-neutral-200 px-3 py-3 text-center dark:border-neutral-800">
      <div className="text-lg font-semibold">{value}</div>
      <div className="text-xs text-neutral-500">{label}</div>
    </div>
  );
}
