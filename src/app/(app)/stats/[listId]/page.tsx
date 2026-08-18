import { AppHeader } from "@/components/layout/AppHeader";
import { getListStats } from "@/lib/stats/queries";

export default async function ListStatsPage({
  params,
}: {
  params: Promise<{ listId: string }>;
}) {
  const { listId } = await params;
  const stats = await getListStats(listId);

  return (
    <div>
      <AppHeader title={stats.listName} />
      <div className="space-y-5 px-4 py-4">
        <div className="grid grid-cols-3 gap-3">
          <StatCard label="Tentativi" value={String(stats.attemptsCount)} />
          <StatCard label="Precisione" value={`${Math.round(stats.accuracy * 100)}%`} />
          <StatCard label="Punteggio" value={`${Math.round(stats.avgScore * 100)}%`} />
        </div>

        <section>
          <h2 className="mb-2 text-sm font-semibold text-neutral-500">Per elemento</h2>
          <ul className="space-y-2">
            {[...stats.items]
              .sort((a, b) => a.avgScore - b.avgScore)
              .map((item) => (
                <li
                  key={item.itemId}
                  className="flex items-center justify-between rounded-xl border border-neutral-200 px-4 py-3 dark:border-neutral-800"
                >
                  <span className="text-sm font-medium">{item.title}</span>
                  <span className="text-xs text-neutral-500">
                    {item.attemptsCount === 0
                      ? "mai provato"
                      : `${Math.round(item.avgScore * 100)}% · ${item.attemptsCount} tent.`}
                  </span>
                </li>
              ))}
          </ul>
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
