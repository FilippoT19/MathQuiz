import Link from "next/link";
import { AppHeader } from "@/components/layout/AppHeader";
import { Latex } from "@/components/Latex";
import { createClient } from "@/lib/supabase/server";
import { deleteList, removeItemFromList } from "@/lib/lists/actions";

export default async function ListDetailPage({
  params,
}: {
  params: Promise<{ listId: string }>;
}) {
  const { listId } = await params;
  const supabase = await createClient();

  const [{ data: list, error: listError }, { data: listItems, error: itemsError }] =
    await Promise.all([
      supabase.from("lists").select("id, name, description").eq("id", listId).single(),
      supabase
        .from("list_items")
        .select("id, position, items(id, title, latex_body)")
        .eq("list_id", listId)
        .order("position"),
    ]);

  if (listError) throw new Error(listError.message);
  if (itemsError) throw new Error(itemsError.message);

  return (
    <div>
      <AppHeader title={list.name} />
      <div className="space-y-4 px-4 py-4">
        {list.description && <p className="text-sm text-neutral-500">{list.description}</p>}

        <div className="flex gap-2">
          <Link
            href={`/quiz/new?listId=${listId}`}
            className="flex-1 rounded-lg bg-neutral-900 py-2.5 text-center text-sm font-semibold text-white dark:bg-white dark:text-neutral-900"
          >
            Avvia quiz
          </Link>
          <Link
            href={`/lists/${listId}/learn`}
            className="flex-1 rounded-lg border border-neutral-300 py-2.5 text-center text-sm font-medium dark:border-neutral-700"
          >
            Studia (senza voto)
          </Link>
        </div>
        <Link
          href={`/lists/${listId}/add`}
          className="block rounded-lg border border-dashed border-neutral-300 py-2.5 text-center text-sm font-medium text-neutral-500 dark:border-neutral-700"
        >
          + Aggiungi elementi
        </Link>

        <ul className="space-y-2">
          {(listItems ?? []).map((li) => {
            const item = (Array.isArray(li.items) ? li.items[0] : li.items) as {
              id: string;
              title: string;
              latex_body: string;
            };
            return (
              <li
                key={li.id}
                className="flex items-center justify-between rounded-xl border border-neutral-200 px-4 py-3 dark:border-neutral-800"
              >
                <Link href={`/catalog/${item.id}`} className="min-w-0 flex-1">
                  <div className="truncate text-sm font-medium">{item.title}</div>
                  <div className="mt-1 text-base">
                    <Latex>{item.latex_body}</Latex>
                  </div>
                </Link>
                <form action={removeItemFromList.bind(null, listId, li.id)}>
                  <button type="submit" className="ml-3 text-xs text-neutral-400">
                    Rimuovi
                  </button>
                </form>
              </li>
            );
          })}
          {(listItems ?? []).length === 0 && (
            <li className="rounded-xl border border-dashed border-neutral-300 px-4 py-6 text-center text-sm text-neutral-500 dark:border-neutral-700">
              Lista vuota — aggiungi elementi dal catalogo.
            </li>
          )}
        </ul>

        <form action={deleteList.bind(null, listId)} className="pt-4">
          <button type="submit" className="w-full text-center text-sm text-red-600">
            Elimina lista
          </button>
        </form>
      </div>
    </div>
  );
}
