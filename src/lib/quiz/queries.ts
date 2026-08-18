import { createClient } from "@/lib/supabase/server";
import { getAnswerTypeDefinition, type ScoringMode } from "@/lib/answer-types";
import type { Json } from "@/lib/db/types";

export interface RunnerQuestion {
  sessionItemId: string;
  position: number;
  itemId: string;
  title: string;
  latexBody: string;
  answerType: string;
  publicConfig: Record<string, unknown>;
  params: Json;
  prompt: string | null;
  answered: boolean;
}

export interface RunnerSession {
  id: string;
  mode: { timed: boolean; time_limit_seconds: number | null; scoring_mode: ScoringMode; order_mode: string };
  completedAt: string | null;
  questions: RunnerQuestion[];
}

export async function getSessionForRunner(sessionId: string): Promise<RunnerSession> {
  const supabase = await createClient();

  const { data: session, error: sessionError } = await supabase
    .from("quiz_sessions")
    .select("id, mode, completed_at")
    .eq("id", sessionId)
    .single();
  if (sessionError) throw new Error(sessionError.message);

  const { data: sessionItems, error: itemsError } = await supabase
    .from("quiz_session_items")
    .select("id, position, generated_params, items(id, title, latex_body, answer_type, answer_config)")
    .eq("session_id", sessionId)
    .order("position");
  if (itemsError) throw new Error(itemsError.message);

  const { data: attempts, error: attemptsError } = await supabase
    .from("quiz_attempts")
    .select("session_item_id")
    .in("session_item_id", (sessionItems ?? []).map((si) => si.id));
  if (attemptsError) throw new Error(attemptsError.message);
  const answeredIds = new Set((attempts ?? []).map((a) => a.session_item_id));

  const questions: RunnerQuestion[] = (sessionItems ?? []).map((si) => {
    const item = (Array.isArray(si.items) ? si.items[0] : si.items) as {
      id: string;
      title: string;
      latex_body: string;
      answer_type: string;
      answer_config: Json;
    };
    const definition = getAnswerTypeDefinition(item.answer_type);
    return {
      sessionItemId: si.id,
      position: si.position,
      itemId: item.id,
      title: item.title,
      latexBody: item.latex_body,
      answerType: item.answer_type,
      publicConfig: definition.publicConfig(item.answer_config),
      params: si.generated_params,
      prompt: definition.formatPrompt
        ? definition.formatPrompt(item.answer_config, si.generated_params)
        : null,
      answered: answeredIds.has(si.id),
    };
  });

  return {
    id: session.id,
    mode: session.mode as RunnerSession["mode"],
    completedAt: session.completed_at,
    questions,
  };
}

export interface ResultQuestion {
  sessionItemId: string;
  position: number;
  title: string;
  latexBody: string;
  isCorrect: boolean;
  score: number;
  timeTakenMs: number | null;
  correctAnswer: string;
}

export interface SessionResults {
  id: string;
  startedAt: string;
  completedAt: string | null;
  scoringMode: ScoringMode;
  questions: ResultQuestion[];
}

export async function getSessionResults(sessionId: string): Promise<SessionResults> {
  const supabase = await createClient();

  const { data: session, error: sessionError } = await supabase
    .from("quiz_sessions")
    .select("id, mode, started_at, completed_at")
    .eq("id", sessionId)
    .single();
  if (sessionError) throw new Error(sessionError.message);

  const { data: sessionItems, error: itemsError } = await supabase
    .from("quiz_session_items")
    .select(
      "id, position, generated_params, items(title, latex_body, answer_type, answer_config), quiz_attempts(is_correct, score, time_taken_ms)"
    )
    .eq("session_id", sessionId)
    .order("position");
  if (itemsError) throw new Error(itemsError.message);

  const questions: ResultQuestion[] = (sessionItems ?? []).map((si) => {
    const item = (Array.isArray(si.items) ? si.items[0] : si.items) as {
      title: string;
      latex_body: string;
      answer_type: string;
      answer_config: Json;
    };
    const attempt = (Array.isArray(si.quiz_attempts) ? si.quiz_attempts[0] : si.quiz_attempts) as
      | { is_correct: boolean; score: number; time_taken_ms: number | null }
      | null;
    const definition = getAnswerTypeDefinition(item.answer_type);

    return {
      sessionItemId: si.id,
      position: si.position,
      title: item.title,
      latexBody: item.latex_body,
      isCorrect: attempt?.is_correct ?? false,
      score: attempt?.score ?? 0,
      timeTakenMs: attempt?.time_taken_ms ?? null,
      correctAnswer: definition.formatCorrectAnswer(item.answer_config, si.generated_params),
    };
  });

  const mode = session.mode as { scoring_mode: ScoringMode };

  return {
    id: session.id,
    startedAt: session.started_at,
    completedAt: session.completed_at,
    scoringMode: mode.scoring_mode,
    questions,
  };
}
