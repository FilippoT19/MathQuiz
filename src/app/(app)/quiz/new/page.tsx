import Link from "next/link";
import { AppHeader } from "@/components/layout/AppHeader";
import { QuizConfigForm } from "@/components/quiz/QuizConfigForm";
import { startQuizSession } from "@/lib/quiz/actions";
import { createClient } from "@/lib/supabase/server";

export default async function NewQuizPage({
  searchParams,
}: {
  searchParams: Promise<{ listId?: string }>;
}) {
  const { listId } = await searchParams;
  const supabase = await createClient();

  if (!listId) {
    const { data: lists } = await supabase.from("lists").select("id, name").order("name");
    return (
      <div>
        <AppHeader title="Nuovo quiz" />
        <div className="space-y-2 px-4 py-4">
          <p className="mb-2 text-sm text-neutral-500">Scegli una lista da cui partire.</p>
          {(lists ?? []).map((l) => (
            <Link
              key={l.id}
              href={`/quiz/new?listId=${l.id}`}
              className="block rounded-xl border border-neutral-200 px-4 py-3 text-sm font-medium dark:border-neutral-800"
            >
              {l.name}
            </Link>
          ))}
          {(lists ?? []).length === 0 && (
            <p className="text-sm text-neutral-500">
              Non hai ancora liste.{" "}
              <Link href="/lists/new" className="underline">
                Creane una
              </Link>
              .
            </p>
          )}
        </div>
      </div>
    );
  }

  const [{ data: list }, { count }] = await Promise.all([
    supabase.from("lists").select("id, name").eq("id", listId).single(),
    supabase
      .from("list_items")
      .select("id", { count: "exact", head: true })
      .eq("list_id", listId),
  ]);

  return (
    <div>
      <AppHeader title={list?.name ?? "Nuovo quiz"} />
      <QuizConfigForm listId={listId} itemCount={count ?? 0} onSubmit={startQuizSession} />
    </div>
  );
}
