import { AppHeader } from "@/components/layout/AppHeader";
import { ItemEditor } from "@/components/items/ItemEditor";
import { getCategories, getItem } from "@/lib/catalog/queries";
import { updateItem } from "@/lib/items/actions";

export default async function EditItemPage({
  params,
}: {
  params: Promise<{ itemId: string }>;
}) {
  const { itemId } = await params;
  const [categories, item] = await Promise.all([getCategories(), getItem(itemId)]);

  return (
    <div>
      <AppHeader title="Modifica formula" />
      <ItemEditor
        categories={categories}
        initial={{
          title: item.title,
          description: item.description ?? "",
          categoryId: item.category_id ?? "",
          latexBody: item.latex_body,
          answerType: item.answer_type as
            | "numeric"
            | "numeric_digits"
            | "unit_composition"
            | "reference",
          answerConfig: item.answer_config as Record<string, unknown>,
        }}
        onSubmit={updateItem.bind(null, itemId)}
      />
    </div>
  );
}
