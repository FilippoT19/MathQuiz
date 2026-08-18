import { AppHeader } from "@/components/layout/AppHeader";
import { Latex } from "@/components/Latex";
import { getItems } from "@/lib/catalog/queries";
import { addItemsToListForm } from "@/lib/lists/actions";
import { createClient } from "@/lib/supabase/server";

export default async function AddItemsToListPage({
  params,
  searchParams,
}: {
  params: Promise<{ listId: string }>;
  searchParams: Promise<{ q?: string }>;
}) {
  const { listId } = await params;
  const { q } = await searchParams;
  const supabase = await createClient();

  const [items, { data: existing }] = await Promise.all([
    getItems({ search: q }),
    supabase.from("list_items").select("item_id").eq("list_id", listId),
  ]);

  const existingIds = new Set((existing ?? []).map((e) => e.item_id));
  const available = items.filter((item) => !existingIds.has(item.id));

  return (
    <div>
      <AppHeader title="Aggiungi elementi" />
      <div className="px-4 py-4">
        <form method="get" className="mb-4">
          <input
            type="search"
            name="q"
            placeholder="Cerca per titolo…"
            defaultValue={q ?? ""}
            className="w-full rounded-lg border border-neutral-300 bg-transparent px-3 py-2 text-sm outline-none focus:border-neutral-500 dark:border-neutral-700"
          />
        </form>

        <form action={addItemsToListForm}>
          <input type="hidden" name="listId" value={listId} />
          <ul className="space-y-2">
            {available.map((item) => (
              <li key={item.id}>
                <label className="flex items-center gap-3 rounded-xl border border-neutral-200 px-4 py-3 dark:border-neutral-800">
                  <input type="checkbox" name="itemIds" value={item.id} className="h-4 w-4" />
                  <div className="min-w-0 flex-1">
                    <div className="truncate text-sm font-medium">{item.title}</div>
                    <div className="mt-1 text-base">
                      <Latex>{item.latex_body}</Latex>
                    </div>
                  </div>
                </label>
              </li>
            ))}
            {available.length === 0 && (
              <li className="rounded-xl border border-dashed border-neutral-300 px-4 py-6 text-center text-sm text-neutral-500 dark:border-neutral-700">
                Nessun altro elemento disponibile.
              </li>
            )}
          </ul>

          {available.length > 0 && (
            <button
              type="submit"
              className="mt-4 w-full rounded-lg bg-neutral-900 px-4 py-2.5 text-sm font-semibold text-white dark:bg-white dark:text-neutral-900"
            >
              Aggiungi selezionati
            </button>
          )}
        </form>
      </div>
    </div>
  );
}
