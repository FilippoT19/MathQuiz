import Link from "next/link";
import { AppHeader } from "@/components/layout/AppHeader";
import { Latex } from "@/components/Latex";
import { RevealButton } from "@/components/learn/RevealButton";
import { getItem, getItemStats } from "@/lib/catalog/queries";
import { addItemToListForm } from "@/lib/lists/actions";
import { deleteItem } from "@/lib/items/actions";
import { createClient } from "@/lib/supabase/server";
import { getAnswerTypeDefinition } from "@/lib/answer-types";

const ANSWER_TYPE_LABELS: Record<string, string> = {
  numeric: "Numerico",
  numeric_digits: "Sequenza di cifre",
  unit_composition: "Composizione unità SI",
  reference: "Riferimento simbolico",
};

export default async function ItemDetailPage({
  params,
}: {
  params: Promise<{ itemId: string }>;
}) {
  const { itemId } = await params;
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const [item, stats, { data: lists }] = await Promise.all([
    getItem(itemId),
    getItemStats(itemId),
    supabase.from("lists").select("id, name").order("name"),
  ]);

  const isOwn = item.owner_id === user?.id;
  const reveal = getAnswerTypeDefinition(item.answer_type).revealAnswer(item.answer_config);

  return (
    <div>
      <AppHeader title="Dettaglio" />
      <div className="space-y-5 px-4 py-4">
        <div className="rounded-xl border border-neutral-200 px-4 py-6 text-center dark:border-neutral-800">
          <div className="text-2xl">
            <Latex display>{item.latex_body}</Latex>
          </div>
        </div>

        <div>
          <h1 className="text-lg font-semibold">{item.title}</h1>
          {item.description && (
            <p className="mt-1 text-sm text-neutral-500">{item.description}</p>
          )}
          <span className="mt-2 inline-block rounded-full bg-neutral-100 px-2 py-1 text-[10px] font-medium text-neutral-500 dark:bg-neutral-900">
            {ANSWER_TYPE_LABELS[item.answer_type] ?? item.answer_type}
          </span>
        </div>

        <RevealButton latex={reveal.latex} text={reveal.text} />

        {stats && stats.attempts_count ? (
          <div className="grid grid-cols-3 gap-3">
            <MiniStat label="Tentativi" value={String(stats.attempts_count)} />
            <MiniStat
              label="Precisione"
              value={`${Math.round(((stats.correct_count ?? 0) / stats.attempts_count) * 100)}%`}
            />
            <MiniStat
              label="Punteggio medio"
              value={`${Math.round((stats.avg_score ?? 0) * 100)}%`}
            />
          </div>
        ) : null}

        {lists && lists.length > 0 ? (
          <form action={addItemToListForm} className="flex gap-2">
            <input type="hidden" name="itemId" value={item.id} />
            <select
              name="listId"
              required
              className="flex-1 rounded-lg border border-neutral-300 bg-transparent px-3 py-2 text-sm dark:border-neutral-700"
            >
              {lists.map((l) => (
                <option key={l.id} value={l.id}>
                  {l.name}
                </option>
              ))}
            </select>
            <button
              type="submit"
              className="rounded-lg bg-neutral-900 px-4 py-2 text-sm font-medium text-white dark:bg-white dark:text-neutral-900"
            >
              Aggiungi a lista
            </button>
          </form>
        ) : (
          <Link href="/lists/new" className="text-sm text-neutral-500 underline">
            Crea la tua prima lista per aggiungere questo elemento
          </Link>
        )}

        {isOwn && (
          <div className="flex gap-2 border-t border-neutral-200 pt-4 dark:border-neutral-800">
            <Link
              href={`/items/${item.id}/edit`}
              className="flex-1 rounded-lg border border-neutral-300 py-2 text-center text-sm dark:border-neutral-700"
            >
              Modifica
            </Link>
            <form action={deleteItem.bind(null, item.id)} className="flex-1">
              <button
                type="submit"
                className="w-full rounded-lg border border-red-300 py-2 text-sm text-red-600 dark:border-red-900"
              >
                Elimina
              </button>
            </form>
          </div>
        )}
      </div>
    </div>
  );
}

function MiniStat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-xl border border-neutral-200 px-3 py-3 text-center dark:border-neutral-800">
      <div className="text-lg font-semibold">{value}</div>
      <div className="text-xs text-neutral-500">{label}</div>
    </div>
  );
}
