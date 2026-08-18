import { createClient } from "@/lib/supabase/server";

export async function getCategories() {
  const supabase = await createClient();
  const { data, error } = await supabase.from("categories").select("*").order("name");
  if (error) throw new Error(error.message);
  return data;
}

export interface CatalogFilters {
  categoryId?: string;
  answerType?: string;
  search?: string;
  scope?: "all" | "mine" | "global";
}

export async function getItems(filters: CatalogFilters = {}) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  let query = supabase
    .from("items")
    .select("id, owner_id, category_id, title, description, latex_body, answer_type, answer_config, created_at")
    .order("title");

  if (filters.categoryId) query = query.eq("category_id", filters.categoryId);
  if (filters.answerType) query = query.eq("answer_type", filters.answerType);
  if (filters.search) query = query.ilike("title", `%${filters.search}%`);
  if (filters.scope === "mine" && user) query = query.eq("owner_id", user.id);
  if (filters.scope === "global") query = query.is("owner_id", null);

  const { data, error } = await query;
  if (error) throw new Error(error.message);
  return data;
}

export async function getItem(itemId: string) {
  const supabase = await createClient();
  const { data, error } = await supabase.from("items").select("*").eq("id", itemId).single();
  if (error) throw new Error(error.message);
  return data;
}

export async function getItemStats(itemId: string) {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("item_stats")
    .select("*")
    .eq("item_id", itemId)
    .maybeSingle();
  if (error) throw new Error(error.message);
  return data;
}
