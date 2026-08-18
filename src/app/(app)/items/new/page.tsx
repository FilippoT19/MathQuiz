import { AppHeader } from "@/components/layout/AppHeader";
import { ItemEditor } from "@/components/items/ItemEditor";
import { getCategories } from "@/lib/catalog/queries";
import { createItem } from "@/lib/items/actions";

export default async function NewItemPage() {
  const categories = await getCategories();

  return (
    <div>
      <AppHeader title="Nuova formula" />
      <ItemEditor categories={categories} onSubmit={createItem} />
    </div>
  );
}
