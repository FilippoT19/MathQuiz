import Link from "next/link";
import { AppHeader } from "@/components/layout/AppHeader";
import { AccuracyTrendChart } from "@/components/charts/AccuracyTrendChart";
import { CategoryBreakdownChart } from "@/components/charts/CategoryBreakdownChart";
import { getAccuracyTrend, getCategoryBreakdown, getOverviewStats } from "@/lib/stats/queries";
import { createClient } from "@/lib/supabase/server";

export default async function StatsPage() {
  const supabase = await createClient();
  const [overview, trend, breakdown, { data: lists }] = await Promise.all([
    getOverviewStats(),
    getAccuracyTrend(30),
    getCategoryBreakdown(),
    supabase.from("lists").select("id, name").order("name"),
  ]);

  return (
    <div>
      <AppHeader title="Statistiche" />
      <div className="space-y-6 px-4 py-4">
        <div className="grid grid-cols-3 gap-3">
          <StatCard label="Tentativi" value={String(overview.totalAttempts)} />
          <StatCard label="Precisione" value={`${Math.round(overview.overallAccuracy * 100)}%`} />
          <StatCard label="Punteggio" value={`${Math.round(overview.avgScore * 100)}%`} />
        </div>

        <section>
          <h2 className="mb-2 text-sm font-semibold text-neutral-500">Precisione — ultimi 30 giorni</h2>
          <AccuracyTrendChart data={trend} />
        </section>

        <section>
          <h2 className="mb-2 text-sm font-semibold text-neutral-500">Per categoria</h2>
          <CategoryBreakdownChart data={breakdown} />
        </section>

        <section>
          <h2 className="mb-2 text-sm font-semibold text-neutral-500">Per lista</h2>
          <ul className="space-y-2">
            {(lists ?? []).map((l) => (
              <li key={l.id}>
                <Link
                  href={`/stats/${l.id}`}
                  className="block rounded-xl border border-neutral-200 px-4 py-3 text-sm font-medium dark:border-neutral-800"
                >
                  {l.name}
                </Link>
              </li>
            ))}
            {(lists ?? []).length === 0 && (
              <li className="rounded-xl border border-dashed border-neutral-300 px-4 py-6 text-center text-sm text-neutral-500 dark:border-neutral-700">
                Nessuna lista ancora.
              </li>
            )}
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
