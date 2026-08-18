import { AppHeader } from "@/components/layout/AppHeader";
import { LearnFlashcards, type LearnCard } from "@/components/learn/LearnFlashcards";
import { getAnswerTypeDefinition } from "@/lib/answer-types";
import { createClient } from "@/lib/supabase/server";
import type { Json } from "@/lib/db/types";

export default async function LearnListPage({
  params,
}: {
  params: Promise<{ listId: string }>;
}) {
  const { listId } = await params;
  const supabase = await createClient();

  const [{ data: list }, { data: listItems }] = await Promise.all([
    supabase.from("lists").select("id, name").eq("id", listId).single(),
    supabase
      .from("list_items")
      .select("position, items(id, title, latex_body, answer_type, answer_config)")
      .eq("list_id", listId)
      .order("position"),
  ]);

  const cards: LearnCard[] = (listItems ?? []).map((li) => {
    const item = (Array.isArray(li.items) ? li.items[0] : li.items) as {
      id: string;
      title: string;
      latex_body: string;
      answer_type: string;
      answer_config: Json;
    };
    const reveal = getAnswerTypeDefinition(item.answer_type).revealAnswer(item.answer_config);
    return {
      itemId: item.id,
      title: item.title,
      latexBody: item.latex_body,
      latex: reveal.latex,
      text: reveal.text,
    };
  });

  return (
    <div>
      <AppHeader title={`Studia — ${list?.name ?? ""}`} />
      <LearnFlashcards cards={cards} />
    </div>
  );
}
