"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Field } from "@/components/ui/field";
import { api } from "@/lib/api-client";

// Nail tech login, laid out like the booking modal: title row, fields, footer with the action.
export function LoginForm() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(event) {
    event.preventDefault();
    setBusy(true);
    setError("");
    try {
      await api("/api/auth/login", { method: "POST", body: { email, password } });
      router.replace("/admin");
      router.refresh();
    } catch (err) {
      setError(err.message);
      setBusy(false);
    }
  }

  return (
    <form
      onSubmit={submit}
      className="flex w-full flex-col bg-white sm:max-w-md sm:rounded-[28px] sm:shadow-[0_30px_80px_rgb(0_0_0/0.18)]"
    >
      <header className="px-6 pt-8 pb-2 sm:px-8">
        <p className="font-title text-[34px] font-[575] tracking-[-0.03em]">fionails</p>
        <h1 className="mt-1 font-sans text-[17px] font-medium tracking-normal text-muted">Nail tech login</h1>
      </header>

      <div className="space-y-5 px-6 pt-4 pb-6 sm:px-8">
        <Field
          compact
          label="Email"
          type="email"
          inputMode="email"
          autoComplete="username"
          autoFocus
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />
        <Field
          compact
          label="Password"
          type="password"
          autoComplete="current-password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          error={error}
        />
        <details className="group text-[14px]">
          <summary className="cursor-pointer list-none text-rose hover:underline [&::-webkit-details-marker]:hidden">
            Forgot password?
          </summary>
          <p className="mt-2 rounded-xl bg-tile p-3 leading-relaxed text-muted">
            Ask the person who runs the website to run <code className="text-ink">npm run reset-password</code> on the
            server. Then log in with the password from setup and choose a new one in Settings.
          </p>
        </details>
      </div>

      <footer className="flex items-center justify-between gap-4 border-t border-line/70 px-6 py-4 sm:px-8">
        <a href="/" className="text-[14px] text-muted hover:text-ink hover:underline">
          Back to the site
        </a>
        <Button type="submit" disabled={busy || !email || !password}>
          {busy ? "Logging in…" : "Log in"}
        </Button>
      </footer>
    </form>
  );
}
