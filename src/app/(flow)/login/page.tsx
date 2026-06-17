"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/Button";
import { Field, inputClass } from "@/components/ui/Field";
import { Notice } from "@/components/ui/Notice";
import { AUTH_NOT_CONFIGURED_MESSAGE, getAuthStatus } from "@/lib/auth";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);

  const auth = getAuthStatus();

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!email.trim() || !password) {
      setError("Bitte geben Sie E-Mail und Passwort ein.");
      return;
    }
    setError(null);
    // No live auth in v0.1 — continue into the dashboard in foundation mode.
    router.push("/dashboard");
  }

  return (
    <div className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center px-5 py-12">
      <h1 className="text-2xl font-semibold tracking-tight text-ink-900">
        Einloggen
      </h1>
      <p className="mt-1.5 text-sm text-ink-500">
        Willkommen zurück in Ihrem digitalen Büro.
      </p>

      <form onSubmit={handleSubmit} className="mt-7 space-y-4" noValidate>
        <Field label="E-Mail" htmlFor="email">
          <input
            id="email"
            type="email"
            className={inputClass}
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="name@firma.ch"
            autoComplete="email"
          />
        </Field>
        <Field label="Passwort" htmlFor="password">
          <input
            id="password"
            type="password"
            className={inputClass}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Ihr Passwort"
            autoComplete="current-password"
          />
        </Field>

        {error && <p className="text-sm text-rose-500">{error}</p>}

        <Button type="submit" fullWidth size="lg">
          Einloggen
        </Button>
      </form>

      <p className="mt-5 text-center text-sm text-ink-500">
        Noch kein Konto?{" "}
        <Link href="/signup" className="font-medium text-brand-600 hover:text-brand-700">
          Kostenlos starten
        </Link>
      </p>

      {!auth.configured && (
        <Notice tone="warn" className="mt-6" title={AUTH_NOT_CONFIGURED_MESSAGE}>
          Es ist keine echte Anmeldung verbunden. In diesem Foundation-Modus
          gelangen Sie direkt in das lokal gespeicherte Demo-Büro.
        </Notice>
      )}
    </div>
  );
}
