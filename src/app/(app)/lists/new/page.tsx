import { AppHeader } from "@/components/layout/AppHeader";
import { createList } from "@/lib/lists/actions";

export default function NewListPage() {
  return (
    <div>
      <AppHeader title="Nuova lista" />
      <form action={createList} className="space-y-4 px-4 py-4">
        <div>
          <label htmlFor="name" className="block text-sm font-medium">
            Nome
          </label>
          <input
            id="name"
            name="name"
            required
            className="mt-1 w-full rounded-lg border border-neutral-300 bg-transparent px-3 py-2 text-base outline-none focus:border-neutral-500 dark:border-neutral-700"
            placeholder="Es. Esame di Analisi 1"
          />
        </div>
        <div>
          <label htmlFor="description" className="block text-sm font-medium">
            Descrizione (opzionale)
          </label>
          <textarea
            id="description"
            name="description"
            rows={3}
            className="mt-1 w-full rounded-lg border border-neutral-300 bg-transparent px-3 py-2 text-base outline-none focus:border-neutral-500 dark:border-neutral-700"
          />
        </div>
        <button
          type="submit"
          className="w-full rounded-lg bg-neutral-900 px-4 py-2.5 text-sm font-medium text-white dark:bg-white dark:text-neutral-900"
        >
          Crea lista
        </button>
      </form>
    </div>
  );
}
