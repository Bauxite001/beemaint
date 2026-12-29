"use client";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { createBrowserSupabase } from "@/lib/supabase/browser";
import { input } from "./ui";

export function LoginForm() {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const signIn = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    setBusy(true);
    setError("");
    const { error: problem } = await createBrowserSupabase().auth.signInWithPassword({
      email: String(form.get("email")).trim(),
      password: String(form.get("password")),
    });
    if (problem) {
      setError(problem.status === 400 ? "The email or password is not right." : "Sign-in did not work just now. Check your connection and try again.");
      setBusy(false);
      return;
    }
    router.replace("/admin");
    router.refresh();
  };

  return (
    <form onSubmit={signIn} className="grid gap-5">
      <label>
        Email
        <input name="email" type="email" required autoComplete="username" className={input} />
      </label>
      <label>
        Password
        <input name="password" type="password" required autoComplete="current-password" className={input} />
      </label>
      <div>
        <button type="submit" className="button" disabled={busy}>
          {busy ? "Signing in" : "Sign in"}
        </button>
      </div>
      <p aria-live="polite" className="text-danger">
        {error}
      </p>
    </form>
  );
}
