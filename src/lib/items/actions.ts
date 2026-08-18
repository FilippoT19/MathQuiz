"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { getAnswerTypeDefinition } from "@/lib/answer-types";

export interface ItemInput {
  title: string;
  description?: string;
  categoryId?: string | null;
  latexBody: string;
  answerType: string;
  answerConfig: unknown;
}

export async function createItem(input: ItemInput) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/auth");

  const definition = getAnswerTypeDefinition(input.answerType);
  const parsedConfig = definition.configSchema.parse(input.answerConfig);

  const { data, error } = await supabase
    .from("items")
    .insert({
      owner_id: user.id,
      category_id: input.categoryId ?? null,
      title: input.title,
      description: input.description ?? null,
      latex_body: input.latexBody,
      answer_type: input.answerType,
      answer_config: parsedConfig,
    })
    .select("id")
    .single();

  if (error) throw new Error(error.message);

  revalidatePath("/catalog");
  redirect(`/catalog/${data.id}`);
}

export async function updateItem(itemId: string, input: ItemInput) {
  const supabase = await createClient();
  const definition = getAnswerTypeDefinition(input.answerType);
  const parsedConfig = definition.configSchema.parse(input.answerConfig);

  const { error } = await supabase
    .from("items")
    .update({
      category_id: input.categoryId ?? null,
      title: input.title,
      description: input.description ?? null,
      latex_body: input.latexBody,
      answer_type: input.answerType,
      answer_config: parsedConfig,
    })
    .eq("id", itemId);

  if (error) throw new Error(error.message);

  revalidatePath("/catalog");
  revalidatePath(`/catalog/${itemId}`);
  redirect(`/catalog/${itemId}`);
}

export async function deleteItem(itemId: string) {
  const supabase = await createClient();
  const { error } = await supabase.from("items").delete().eq("id", itemId);
  if (error) throw new Error(error.message);
  revalidatePath("/catalog");
  redirect("/catalog");
}
