"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useOfficeState } from "@/components/providers/OfficeStateProvider";
import { Button } from "@/components/ui/Button";
import { Field, inputClass } from "@/components/ui/Field";
import { Notice } from "@/components/ui/Notice";
import { AUTH_NOT_CONFIGURED_MESSAGE, getAuthStatus } from "@/lib/auth";
import { isValidPlanId } from "@/lib/pricing";

export default function SignupPage() {
  const router = useRouter();
  const { update } = useOfficeState();
  const [plan, setPlan] = useState("free");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [company, setCompany] = useState("");
  const [error, setError] = useState<string | null>(null);

  const auth = getAuthStatus();

  // Read a preselected plan from the URL without de-opting to client rendering.
  useEffect(() => {
    const param = new URLSearchParams(window.location.search).get("plan");
    // Intentional one-time read of the URL param after mount.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (param && isValidPlanId(param)) setPlan(param);
  }, []);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim() || !email.trim() || !password || !company.trim()) {
      setError("Bitte füllen Sie alle Felder aus.");
      return;
    }
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) {
      setError("Bitte geben Sie eine gültige E-Mail-Adresse ein.");
      return;
    }
    if (password.length < 6) {
      setError("Das Passwort muss mindestens 6 Zeichen lang sein.");
      return;
    }
    setError(null);
    update((prev) => ({
      ...prev,
      account: { name: name.trim(), email: email.trim(), companyName: company.trim() },
      company: { ...prev.company, name: company.trim() },
    }));
    router.push(`/select-plan?plan=${plan}`);
  }

  return (
    <div className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center px-5 py-12">
      <h1 className="text-2xl font-semibold tracking-tight text-ink-900">
        Konto erstellen
      </h1>
      <p className="mt-1.5 text-sm text-ink-500">
        Erstellen Sie Ihr digitales Büro — kostenlos starten.
      </p>

      <form onSubmit={handleSubmit} className="mt-7 space-y-4" noValidate>
        <Field label="Name" htmlFor="name">
          <input
            id="name"
            className={inputClass}
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Ihr Name"
            autoComplete="name"
          />
        </Field>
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
            placeholder="Mindestens 6 Zeichen"
            autoComplete="new-password"
          />
        </Field>
        <Field label="Firmenname" htmlFor="company">
          <input
            id="company"
            className={inputClass}
            value={company}
            onChange={(e) => setCompany(e.target.value)}
            placeholder="Ihre Firma"
            autoComplete="organization"
          />
        </Field>

        {error && <p className="text-sm text-rose-500">{error}</p>}

        <Button type="submit" fullWidth size="lg">
          Konto erstellen
        </Button>
      </form>

      <p className="mt-5 text-center text-sm text-ink-500">
        Bereits ein Konto?{" "}
        <Link href="/login" className="font-medium text-brand-600 hover:text-brand-700">
          Einloggen
        </Link>
      </p>

      {!auth.configured && (
        <Notice tone="warn" className="mt-6" title={AUTH_NOT_CONFIGURED_MESSAGE}>
          Ihre Eingaben werden nur lokal in diesem Browser gespeichert
          (Foundation-Modus). Es wird kein echtes Konto auf einem Server
          angelegt.
        </Notice>
      )}
    </div>
  );
}
