import { createClient } from "@/lib/supabase/server";

export interface OverviewStats {
  totalAttempts: number;
  overallAccuracy: number;
  avgScore: number;
  weakestItems: { itemId: string; title: string; avgScore: number; attemptsCount: number }[];
  recentSessions: {
    id: string;
    startedAt: string;
    completedAt: string | null;
    listName: string | null;
  }[];
}

export async function getOverviewStats(): Promise<OverviewStats> {
  const supabase = await createClient();

  const { data: attempts, error: attemptsError } = await supabase
    .from("quiz_attempts")
    .select("score, is_correct");
  if (attemptsError) throw new Error(attemptsError.message);

  const totalAttempts = attempts?.length ?? 0;
  const overallAccuracy = totalAttempts
    ? (attempts ?? []).filter((a) => a.is_correct).length / totalAttempts
    : 0;
  const avgScore = totalAttempts
    ? (attempts ?? []).reduce((sum, a) => sum + a.score, 0) / totalAttempts
    : 0;

  const { data: itemStats, error: itemStatsError } = await supabase
    .from("item_stats")
    .select("item_id, avg_score, attempts_count, items(title)")
    .order("avg_score", { ascending: true })
    .limit(5);
  if (itemStatsError) throw new Error(itemStatsError.message);

  const weakestItems = (itemStats ?? [])
    .filter((row): row is typeof row & { item_id: string } => row.item_id !== null)
    .map((row) => {
      const item = (Array.isArray(row.items) ? row.items[0] : row.items) as { title: string } | null;
      return {
        itemId: row.item_id,
        title: item?.title ?? "—",
        avgScore: row.avg_score ?? 0,
        attemptsCount: row.attempts_count ?? 0,
      };
    });

  const { data: sessions, error: sessionsError } = await supabase
    .from("quiz_sessions")
    .select("id, started_at, completed_at, lists(name)")
    .order("started_at", { ascending: false })
    .limit(5);
  if (sessionsError) throw new Error(sessionsError.message);

  const recentSessions = (sessions ?? []).map((s) => {
    const list = (Array.isArray(s.lists) ? s.lists[0] : s.lists) as { name: string } | null;
    return {
      id: s.id,
      startedAt: s.started_at,
      completedAt: s.completed_at,
      listName: list?.name ?? null,
    };
  });

  return { totalAttempts, overallAccuracy, avgScore, weakestItems, recentSessions };
}

export interface TrendPoint {
  date: string;
  accuracy: number;
  avgScore: number;
  attempts: number;
}

export async function getAccuracyTrend(days = 30): Promise<TrendPoint[]> {
  const supabase = await createClient();
  const since = new Date(Date.now() - days * 24 * 60 * 60 * 1000).toISOString();

  const { data, error } = await supabase
    .from("quiz_attempts")
    .select("score, is_correct, answered_at")
    .gte("answered_at", since)
    .order("answered_at");
  if (error) throw new Error(error.message);

  const byDay = new Map<string, { count: number; correct: number; scoreSum: number }>();
  for (const row of data ?? []) {
    const day = row.answered_at.slice(0, 10);
    const bucket = byDay.get(day) ?? { count: 0, correct: 0, scoreSum: 0 };
    bucket.count += 1;
    bucket.correct += row.is_correct ? 1 : 0;
    bucket.scoreSum += row.score;
    byDay.set(day, bucket);
  }

  return Array.from(byDay.entries()).map(([date, b]) => ({
    date,
    accuracy: b.correct / b.count,
    avgScore: b.scoreSum / b.count,
    attempts: b.count,
  }));
}

export interface CategoryBreakdown {
  name: string;
  accuracy: number;
  avgScore: number;
  attempts: number;
}

export async function getCategoryBreakdown(): Promise<CategoryBreakdown[]> {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("item_stats")
    .select("attempts_count, correct_count, avg_score, items(category_id, categories(name))");
  if (error) throw new Error(error.message);

  const byCategory = new Map<string, { attempts: number; correct: number; scoreSum: number }>();
  for (const row of data ?? []) {
    const item = (Array.isArray(row.items) ? row.items[0] : row.items) as {
      categories: { name: string } | { name: string }[] | null;
    } | null;
    const categoryRaw = item?.categories ?? null;
    const category = (Array.isArray(categoryRaw) ? categoryRaw[0] : categoryRaw) as { name: string } | null;
    const name = category?.name ?? "Senza categoria";

    const bucket = byCategory.get(name) ?? { attempts: 0, correct: 0, scoreSum: 0 };
    bucket.attempts += row.attempts_count ?? 0;
    bucket.correct += row.correct_count ?? 0;
    bucket.scoreSum += (row.avg_score ?? 0) * (row.attempts_count ?? 0);
    byCategory.set(name, bucket);
  }

  return Array.from(byCategory.entries()).map(([name, b]) => ({
    name,
    accuracy: b.attempts ? b.correct / b.attempts : 0,
    avgScore: b.attempts ? b.scoreSum / b.attempts : 0,
    attempts: b.attempts,
  }));
}

export interface ListStatsDetail {
  listId: string;
  listName: string;
  attemptsCount: number;
  accuracy: number;
  avgScore: number;
  items: { itemId: string; title: string; attemptsCount: number; avgScore: number; accuracy: number }[];
}

export async function getListStats(listId: string): Promise<ListStatsDetail> {
  const supabase = await createClient();

  const { data: list, error: listError } = await supabase
    .from("lists")
    .select("id, name")
    .eq("id", listId)
    .single();
  if (listError) throw new Error(listError.message);

  const { data: listItems, error: listItemsError } = await supabase
    .from("list_items")
    .select("item_id, items(title)")
    .eq("list_id", listId);
  if (listItemsError) throw new Error(listItemsError.message);

  const itemIds = (listItems ?? []).map((li) => li.item_id);

  const { data: itemStats, error: itemStatsError } = itemIds.length
    ? await supabase.from("item_stats").select("item_id, attempts_count, avg_score, correct_count").in("item_id", itemIds)
    : { data: [], error: null };
  if (itemStatsError) throw new Error(itemStatsError.message);

  const statsByItem = new Map((itemStats ?? []).map((s) => [s.item_id, s]));

  const items = (listItems ?? []).map((li) => {
    const item = (Array.isArray(li.items) ? li.items[0] : li.items) as { title: string } | null;
    const stat = statsByItem.get(li.item_id);
    return {
      itemId: li.item_id,
      title: item?.title ?? "—",
      attemptsCount: stat?.attempts_count ?? 0,
      avgScore: stat?.avg_score ?? 0,
      accuracy:
        stat && stat.correct_count !== null && stat.attempts_count
          ? stat.correct_count / stat.attempts_count
          : 0,
    };
  });

  const totalAttempts = items.reduce((sum, i) => sum + i.attemptsCount, 0);
  const totalCorrect = (itemStats ?? []).reduce((sum, s) => sum + (s.correct_count ?? 0), 0);
  const scoreSum = (itemStats ?? []).reduce(
    (sum, s) => sum + (s.avg_score ?? 0) * (s.attempts_count ?? 0),
    0
  );

  return {
    listId,
    listName: list.name,
    attemptsCount: totalAttempts,
    accuracy: totalAttempts ? totalCorrect / totalAttempts : 0,
    avgScore: totalAttempts ? scoreSum / totalAttempts : 0,
    items,
  };
}
