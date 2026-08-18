import { signOut } from "@/lib/auth/actions";

export function AppHeader({ title }: { title: string }) {
  return (
    <header className="sticky top-0 z-10 flex items-center justify-between border-b border-neutral-200 bg-white/95 px-4 py-3 pt-[calc(env(safe-area-inset-top)+0.75rem)] backdrop-blur dark:border-neutral-800 dark:bg-neutral-950/95">
      <h1 className="text-lg font-semibold tracking-tight">{title}</h1>
      <form action={signOut}>
        <button type="submit" className="text-xs text-neutral-400 hover:text-neutral-600 dark:hover:text-neutral-300">
          Esci
        </button>
      </form>
    </header>
  );
}
