"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export async function createList(formData: FormData) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/auth");

  const name = String(formData.get("name") ?? "").trim();
  const description = String(formData.get("description") ?? "").trim() || null;
  if (!name) throw new Error("Il nome della lista è obbligatorio.");

  const { data, error } = await supabase
    .from("lists")
    .insert({ owner_id: user.id, name, description })
    .select("id")
    .single();

  if (error) throw new Error(error.message);

  revalidatePath("/lists");
  redirect(`/lists/${data.id}`);
}

export async function deleteList(listId: string) {
  const supabase = await createClient();
  const { error } = await supabase.from("lists").delete().eq("id", listId);
  if (error) throw new Error(error.message);
  revalidatePath("/lists");
  redirect("/lists");
}

export async function addItemsToList(listId: string, itemIds: string[]) {
  const supabase = await createClient();

  const { data: existing } = await supabase
    .from("list_items")
    .select("position")
    .eq("list_id", listId)
    .order("position", { ascending: false })
    .limit(1);

  let nextPosition = (existing?.[0]?.position ?? -1) + 1;
  const rows = itemIds.map((itemId) => ({
    list_id: listId,
    item_id: itemId,
    position: nextPosition++,
  }));

  const { error } = await supabase
    .from("list_items")
    .upsert(rows, { onConflict: "list_id,item_id", ignoreDuplicates: true });

  if (error) throw new Error(error.message);
  revalidatePath(`/lists/${listId}`);
  revalidatePath(`/lists/${listId}/add`);
}

export async function addItemToListForm(formData: FormData) {
  const listId = String(formData.get("listId") ?? "");
  const itemId = String(formData.get("itemId") ?? "");
  if (!listId || !itemId) throw new Error("Lista o elemento mancante.");
  await addItemsToList(listId, [itemId]);
  revalidatePath(`/catalog/${itemId}`);
}

export async function addItemsToListForm(formData: FormData) {
  const listId = String(formData.get("listId") ?? "");
  const itemIds = formData.getAll("itemIds").map(String);
  if (!listId || itemIds.length === 0) return;
  await addItemsToList(listId, itemIds);
  redirect(`/lists/${listId}`);
}

export async function removeItemFromList(listId: string, listItemId: string) {
  const supabase = await createClient();
  const { error } = await supabase.from("list_items").delete().eq("id", listItemId);
  if (error) throw new Error(error.message);
  revalidatePath(`/lists/${listId}`);
}
