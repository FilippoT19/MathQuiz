"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

type Mode = "signin" | "signup";
type Status = "idle" | "submitting" | "error" | "check-email";

export default function AuthPage() {
  const router = useRouter();
  const [mode, setMode] = useState<Mode>("signin");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [status, setStatus] = useState<Status>("idle");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setStatus("submitting");
    setErrorMessage(null);

    const supabase = createClient();

    if (mode === "signin") {
      const { error } = await supabase.auth.signInWithPassword({ email, password });
      if (error) {
        setStatus("error");
        setErrorMessage(error.message);
        return;
      }
      router.push("/dashboard");
      return;
    }

    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: { emailRedirectTo: `${window.location.origin}/auth/callback` },
    });
    if (error) {
      setStatus("error");
      setErrorMessage(error.message);
      return;
    }
    if (data.session) {
      router.push("/dashboard");
      return;
    }
    setStatus("check-email");
  }

  async function handleGoogle() {
    setStatus("submitting");
    setErrorMessage(null);
    const supabase = createClient();
    const { error } = await supabase.auth.signInWithOAuth({
      provider: "google",
      options: { redirectTo: `${window.location.origin}/auth/callback` },
    });
    if (error) {
      setStatus("error");
      setErrorMessage(error.message);
    }
    // On success the browser navigates away to Google, so no further state change here.
  }

  return (
    <main className="flex min-h-full flex-1 flex-col items-center justify-center px-6 py-12">
      <div className="w-full max-w-sm">
        <h1 className="text-2xl font-semibold tracking-tight">MathQuiz</h1>
        <p className="mt-2 text-sm text-neutral-500">
          {mode === "signin" ? "Accedi al tuo account." : "Crea un nuovo account."}
        </p>

        {status === "check-email" ? (
          <div className="mt-8 rounded-lg border border-neutral-200 bg-neutral-50 p-4 text-sm dark:border-neutral-800 dark:bg-neutral-900">
            Se l&apos;indirizzo <strong>{email}</strong> è nuovo, riceverai un&apos;email di
            conferma. Apri il link da questo dispositivo per completare la registrazione.
          </div>
        ) : (
          <>
            <div className="mt-6 flex gap-2">
              <button
                type="button"
                onClick={() => {
                  setMode("signin");
                  setStatus("idle");
                  setErrorMessage(null);
                }}
                className={`flex-1 rounded-lg py-2 text-sm font-medium ${
                  mode === "signin"
                    ? "bg-neutral-900 text-white dark:bg-white dark:text-neutral-900"
                    : "border border-neutral-300 dark:border-neutral-700"
                }`}
              >
                Accedi
              </button>
              <button
                type="button"
                onClick={() => {
                  setMode("signup");
                  setStatus("idle");
                  setErrorMessage(null);
                }}
                className={`flex-1 rounded-lg py-2 text-sm font-medium ${
                  mode === "signup"
                    ? "bg-neutral-900 text-white dark:bg-white dark:text-neutral-900"
                    : "border border-neutral-300 dark:border-neutral-700"
                }`}
              >
                Registrati
              </button>
            </div>

            <form onSubmit={handleSubmit} className="mt-6 space-y-4">
              <div>
                <label htmlFor="email" className="block text-sm font-medium">
                  Email
                </label>
                <input
                  id="email"
                  type="email"
                  required
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="mt-1 block w-full rounded-lg border border-neutral-300 bg-transparent px-3 py-2 text-base outline-none focus:border-neutral-500 dark:border-neutral-700"
                  placeholder="tu@esempio.com"
                />
              </div>

              <div>
                <div className="flex items-center justify-between">
                  <label htmlFor="password" className="block text-sm font-medium">
                    Password
                  </label>
                  {mode === "signin" && (
                    <a href="/auth/reset-password" className="text-xs text-neutral-400 underline">
                      Password dimenticata?
                    </a>
                  )}
                </div>
                <input
                  id="password"
                  type="password"
                  required
                  minLength={6}
                  autoComplete={mode === "signin" ? "current-password" : "new-password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="mt-1 block w-full rounded-lg border border-neutral-300 bg-transparent px-3 py-2 text-base outline-none focus:border-neutral-500 dark:border-neutral-700"
                  placeholder="••••••••"
                />
              </div>

              {status === "error" && errorMessage && (
                <p className="text-sm text-red-500">{errorMessage}</p>
              )}

              <button
                type="submit"
                disabled={status === "submitting"}
                className="w-full rounded-lg bg-neutral-900 px-4 py-2.5 text-sm font-medium text-white disabled:opacity-50 dark:bg-white dark:text-neutral-900"
              >
                {status === "submitting"
                  ? "Attendere…"
                  : mode === "signin"
                    ? "Accedi"
                    : "Crea account"}
              </button>
            </form>

            <div className="mt-4 flex items-center gap-3 text-xs text-neutral-400">
              <div className="h-px flex-1 bg-neutral-200 dark:bg-neutral-800" />
              oppure
              <div className="h-px flex-1 bg-neutral-200 dark:bg-neutral-800" />
            </div>

            <button
              type="button"
              onClick={handleGoogle}
              disabled={status === "submitting"}
              className="mt-4 w-full rounded-lg border border-neutral-300 px-4 py-2.5 text-sm font-medium disabled:opacity-50 dark:border-neutral-700"
            >
              Continua con Google
            </button>
          </>
        )}
      </div>
    </main>
  );
}
