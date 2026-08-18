import Link from "next/link";
import { AppHeader } from "@/components/layout/AppHeader";
import { createClient } from "@/lib/supabase/server";

export default async function ListsPage() {
  const supabase = await createClient();
  const { data: lists, error } = await supabase
    .from("lists")
    .select("id, name, description, list_items(count)")
    .order("updated_at", { ascending: false });
  if (error) throw new Error(error.message);

  return (
    <div>
      <AppHeader title="Le tue liste" />
      <div className="space-y-4 px-4 py-4">
        <Link
          href="/lists/new"
          className="block rounded-xl bg-neutral-900 px-4 py-3.5 text-center text-sm font-semibold text-white dark:bg-white dark:text-neutral-900"
        >
          + Nuova lista
        </Link>

        <ul className="space-y-2">
          {(lists ?? []).map((list) => {
            const count = (Array.isArray(list.list_items) ? list.list_items[0]?.count : 0) ?? 0;
            return (
              <li key={list.id}>
                <Link
                  href={`/lists/${list.id}`}
                  className="flex items-center justify-between rounded-xl border border-neutral-200 px-4 py-3.5 dark:border-neutral-800"
                >
                  <div>
                    <div className="text-sm font-medium">{list.name}</div>
                    {list.description && (
                      <div className="mt-0.5 text-xs text-neutral-500">{list.description}</div>
                    )}
                  </div>
                  <span className="shrink-0 text-xs text-neutral-400">{count} elementi</span>
                </Link>
              </li>
            );
          })}
          {(lists ?? []).length === 0 && (
            <li className="rounded-xl border border-dashed border-neutral-300 px-4 py-6 text-center text-sm text-neutral-500 dark:border-neutral-700">
              Nessuna lista ancora. Creane una per iniziare a costruire i tuoi quiz.
            </li>
          )}
        </ul>
      </div>
    </div>
  );
}
