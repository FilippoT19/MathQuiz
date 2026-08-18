"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { getAnswerTypeDefinition, type ScoringMode } from "@/lib/answer-types";
import type { Json } from "@/lib/db/types";

export interface StartQuizInput {
  listId: string;
  timed: boolean;
  timeLimitSeconds: number | null;
  scoringMode: ScoringMode;
  orderMode: "random" | "sequential";
}

function shuffle<T>(items: T[]): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export async function startQuizSession(input: StartQuizInput) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/auth");

  const { data: listItems, error: listItemsError } = await supabase
    .from("list_items")
    .select("position, items(id, answer_type, answer_config)")
    .eq("list_id", input.listId)
    .order("position");

  if (listItemsError) throw new Error(listItemsError.message);
  if (!listItems || listItems.length === 0) {
    throw new Error("Questa lista non ha ancora elementi.");
  }

  const ordered = input.orderMode === "random" ? shuffle(listItems) : listItems;

  const { data: session, error: sessionError } = await supabase
    .from("quiz_sessions")
    .insert({
      owner_id: user.id,
      list_id: input.listId,
      mode: {
        timed: input.timed,
        time_limit_seconds: input.timeLimitSeconds,
        scoring_mode: input.scoringMode,
        order_mode: input.orderMode,
      } satisfies Json as Json,
    })
    .select("id")
    .single();

  if (sessionError) throw new Error(sessionError.message);

  const sessionItemRows = ordered.map((row, index) => {
    // Supabase's TS types this embedded relation as an array; it's a single row via the FK.
    const item = (Array.isArray(row.items) ? row.items[0] : row.items) as {
      id: string;
      answer_type: string;
      answer_config: Json;
    };
    const definition = getAnswerTypeDefinition(item.answer_type);
    const params = definition.generateParams(item.answer_config);
    return {
      session_id: session.id,
      item_id: item.id,
      position: index,
      generated_params: params as Json,
    };
  });

  const { error: insertError } = await supabase.from("quiz_session_items").insert(sessionItemRows);
  if (insertError) throw new Error(insertError.message);

  redirect(`/quiz/${session.id}/run`);
}

export async function submitAttempt(input: {
  sessionItemId: string;
  answer: unknown;
  timeTakenMs: number | null;
}) {
  const supabase = await createClient();

  const { data: sessionItem, error: sessionItemError } = await supabase
    .from("quiz_session_items")
    .select("id, generated_params, items(answer_type, answer_config), quiz_sessions(mode)")
    .eq("id", input.sessionItemId)
    .single();

  if (sessionItemError) throw new Error(sessionItemError.message);

  const item = (Array.isArray(sessionItem.items) ? sessionItem.items[0] : sessionItem.items) as {
    answer_type: string;
    answer_config: Json;
  };
  const session = (Array.isArray(sessionItem.quiz_sessions)
    ? sessionItem.quiz_sessions[0]
    : sessionItem.quiz_sessions) as { mode: { scoring_mode: ScoringMode } };

  const definition = getAnswerTypeDefinition(item.answer_type);
  const validatedAnswer = definition.answerSchema.parse(input.answer);
  const result = definition.grade(
    item.answer_config,
    sessionItem.generated_params,
    validatedAnswer,
    session.mode.scoring_mode
  );

  const { error: insertError } = await supabase.from("quiz_attempts").insert({
    session_item_id: input.sessionItemId,
    submitted_answer: validatedAnswer as Json,
    is_correct: result.isCorrect,
    score: result.score,
    time_taken_ms: input.timeTakenMs,
  });

  if (insertError) throw new Error(insertError.message);

  const correctAnswer = definition.formatCorrectAnswer(item.answer_config, sessionItem.generated_params);

  return { isCorrect: result.isCorrect, score: result.score, correctAnswer };
}

export async function completeQuizSession(sessionId: string) {
  const supabase = await createClient();
  const { error } = await supabase
    .from("quiz_sessions")
    .update({ completed_at: new Date().toISOString() })
    .eq("id", sessionId);
  if (error) throw new Error(error.message);

  revalidatePath("/dashboard");
  revalidatePath("/stats");
  redirect(`/quiz/${sessionId}/results`);
}
