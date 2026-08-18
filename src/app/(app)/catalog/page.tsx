import Link from "next/link";
import { AppHeader } from "@/components/layout/AppHeader";
import { Latex } from "@/components/Latex";
import { getCategories, getItems } from "@/lib/catalog/queries";

const ANSWER_TYPE_LABELS: Record<string, string> = {
  numeric: "Numerico",
  numeric_digits: "Cifre",
  unit_composition: "Unità SI",
};

export default async function CatalogPage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string; type?: string; q?: string; scope?: string }>;
}) {
  const params = await searchParams;
  const [categories, items] = await Promise.all([
    getCategories(),
    getItems({
      categoryId: params.category,
      answerType: params.type,
      search: params.q,
      scope: (params.scope as "all" | "mine" | "global") ?? "all",
    }),
  ]);

  return (
    <div>
      <AppHeader title="Catalogo" />
      <div className="px-4 py-4">
        <form className="mb-4 space-y-2" method="get">
          <input
            type="search"
            name="q"
            placeholder="Cerca per titolo…"
            defaultValue={params.q ?? ""}
            className="w-full rounded-lg border border-neutral-300 bg-transparent px-3 py-2 text-sm outline-none focus:border-neutral-500 dark:border-neutral-700"
          />
          <div className="flex gap-2">
            <select
              name="category"
              defaultValue={params.category ?? ""}
              className="flex-1 rounded-lg border border-neutral-300 bg-transparent px-2 py-2 text-sm dark:border-neutral-700"
            >
              <option value="">Tutte le categorie</option>
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.parent_id ? "— " : ""}
                  {c.name}
                </option>
              ))}
            </select>
            <select
              name="type"
              defaultValue={params.type ?? ""}
              className="flex-1 rounded-lg border border-neutral-300 bg-transparent px-2 py-2 text-sm dark:border-neutral-700"
            >
              <option value="">Tutti i tipi</option>
              {Object.entries(ANSWER_TYPE_LABELS).map(([code, label]) => (
                <option key={code} value={code}>
                  {label}
                </option>
              ))}
            </select>
          </div>
          <div className="flex items-center justify-between">
            <div className="flex gap-1 text-xs">
              {(["all", "global", "mine"] as const).map((s) => (
                <button
                  key={s}
                  type="submit"
                  name="scope"
                  value={s}
                  className={`rounded-full px-3 py-1.5 ${
                    (params.scope ?? "all") === s
                      ? "bg-neutral-900 text-white dark:bg-white dark:text-neutral-900"
                      : "border border-neutral-300 dark:border-neutral-700"
                  }`}
                >
                  {s === "all" ? "Tutti" : s === "global" ? "Catalogo" : "Miei"}
                </button>
              ))}
            </div>
            <button type="submit" className="text-xs font-medium text-neutral-500">
              Filtra
            </button>
          </div>
        </form>

        <Link
          href="/items/new"
          className="mb-4 block rounded-xl border border-dashed border-neutral-300 px-4 py-3 text-center text-sm font-medium text-neutral-600 dark:border-neutral-700 dark:text-neutral-300"
        >
          + Aggiungi una formula personalizzata
        </Link>

        <ul className="space-y-2">
          {items.map((item) => (
            <li key={item.id}>
              <Link
                href={`/catalog/${item.id}`}
                className="flex items-center justify-between rounded-xl border border-neutral-200 px-4 py-3 dark:border-neutral-800"
              >
                <div className="min-w-0">
                  <div className="truncate text-sm font-medium">{item.title}</div>
                  <div className="mt-1 text-base">
                    <Latex>{item.latex_body}</Latex>
                  </div>
                </div>
                <span className="ml-3 shrink-0 rounded-full bg-neutral-100 px-2 py-1 text-[10px] font-medium text-neutral-500 dark:bg-neutral-900">
                  {ANSWER_TYPE_LABELS[item.answer_type] ?? item.answer_type}
                </span>
              </Link>
            </li>
          ))}
          {items.length === 0 && (
            <li className="rounded-xl border border-dashed border-neutral-300 px-4 py-6 text-center text-sm text-neutral-500 dark:border-neutral-700">
              Nessun elemento trovato.
            </li>
          )}
        </ul>
      </div>
    </div>
  );
}
