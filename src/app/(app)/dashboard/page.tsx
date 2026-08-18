import Link from "next/link";
import { AppHeader } from "@/components/layout/AppHeader";
import { getOverviewStats } from "@/lib/stats/queries";

function formatPercent(v: number) {
  return `${Math.round(v * 100)}%`;
}

export default async function DashboardPage() {
  const stats = await getOverviewStats();

  return (
    <div>
      <AppHeader title="Dashboard" />
      <div className="space-y-6 px-4 py-4">
        <div className="grid grid-cols-3 gap-3">
          <StatCard label="Tentativi" value={String(stats.totalAttempts)} />
          <StatCard label="Precisione" value={formatPercent(stats.overallAccuracy)} />
          <StatCard label="Punteggio medio" value={formatPercent(stats.avgScore)} />
        </div>

        <Link
          href="/lists"
          className="block rounded-xl bg-neutral-900 px-4 py-3.5 text-center text-sm font-semibold text-white dark:bg-white dark:text-neutral-900"
        >
          Inizia un quiz →
        </Link>

        <section>
          <h2 className="mb-2 text-sm font-semibold text-neutral-500">Da ripassare</h2>
          {stats.weakestItems.length === 0 ? (
            <EmptyHint>Fai qualche quiz per vedere qui le formule più deboli.</EmptyHint>
          ) : (
            <ul className="divide-y divide-neutral-200 overflow-hidden rounded-xl border border-neutral-200 dark:divide-neutral-800 dark:border-neutral-800">
              {stats.weakestItems.map((item) => (
                <li key={item.itemId}>
                  <Link
                    href={`/catalog/${item.itemId}`}
                    className="flex items-center justify-between px-4 py-3 text-sm"
                  >
                    <span>{item.title}</span>
                    <span className="text-neutral-400">
                      {formatPercent(item.avgScore)} · {item.attemptsCount} tent.
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section>
          <h2 className="mb-2 text-sm font-semibold text-neutral-500">Sessioni recenti</h2>
          {stats.recentSessions.length === 0 ? (
            <EmptyHint>Nessuna sessione ancora — crea una lista e avvia il primo quiz.</EmptyHint>
          ) : (
            <ul className="divide-y divide-neutral-200 overflow-hidden rounded-xl border border-neutral-200 dark:divide-neutral-800 dark:border-neutral-800">
              {stats.recentSessions.map((session) => (
                <li key={session.id}>
                  <Link
                    href={
                      session.completedAt
                        ? `/quiz/${session.id}/results`
                        : `/quiz/${session.id}/run`
                    }
                    className="flex items-center justify-between px-4 py-3 text-sm"
                  >
                    <span>{session.listName ?? "Lista eliminata"}</span>
                    <span className="text-neutral-400">
                      {session.completedAt ? "completata" : "in corso"}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}

function StatCard({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-xl border border-neutral-200 px-3 py-3 text-center dark:border-neutral-800">
      <div className="text-xl font-semibold">{value}</div>
      <div className="text-xs text-neutral-500">{label}</div>
    </div>
  );
}

function EmptyHint({ children }: { children: React.ReactNode }) {
  return (
    <div className="rounded-xl border border-dashed border-neutral-300 px-4 py-6 text-center text-sm text-neutral-500 dark:border-neutral-700">
      {children}
    </div>
  );
}
