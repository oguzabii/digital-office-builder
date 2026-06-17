"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useOfficeState } from "@/components/providers/OfficeStateProvider";
import { PageHeader } from "@/components/app-shell/PageHeader";
import { Card } from "@/components/ui/Card";
import { Badge, type BadgeTone } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Field, inputClass } from "@/components/ui/Field";
import { getPlan } from "@/lib/pricing";
import { getAuthStatus } from "@/lib/auth";
import { getBillingStatus } from "@/lib/billing";

export default function SettingsPage() {
  const router = useRouter();
  const { ready, state, update, reset } = useOfficeState();
  const [confirming, setConfirming] = useState(false);

  const plan = getPlan(state.planId);
  const auth = getAuthStatus();
  const billing = getBillingStatus();
  const account = state.account ?? { name: "", email: "", companyName: "" };

  function patchAccount(patch: Partial<typeof account>) {
    update((p) => ({
      ...p,
      account: { ...(p.account ?? { name: "", email: "", companyName: "" }), ...patch },
    }));
  }

  if (!ready) {
    return (
      <div className="mx-auto max-w-3xl px-5 py-16 text-sm text-ink-400">
        Einstellungen werden geladen…
      </div>
    );
  }

  const connections: { label: string; value: string; tone: BadgeTone }[] = [
    {
      label: "Anmeldung (Auth)",
      value: auth.configured ? "Verbunden" : "Nicht verbunden",
      tone: auth.configured ? "live" : "neutral",
    },
    {
      label: "Zahlung (Stripe)",
      value: billing.configured ? "Konfiguriert" : "Nicht verbunden",
      tone: billing.configured ? "live" : "neutral",
    },
    {
      label: "Mailbox",
      value: state.mailbox.configured ? "Vorgemerkt (nicht live)" : "Offen",
      tone: state.mailbox.configured ? "wait" : "neutral",
    },
    {
      label: "Ask Office / KI",
      value: "Lokal · keine externe KI",
      tone: "neutral",
    },
  ];

  return (
    <div className="mx-auto max-w-3xl px-5 py-8 sm:px-6">
      <PageHeader
        title="Einstellungen"
        description="Konto, Paket und Verbindungen Ihres digitalen Büros."
      />

      <Card className="mt-6 p-6">
        <h2 className="font-semibold text-ink-900">Konto</h2>
        <div className="mt-5 grid gap-4 sm:grid-cols-2">
          <Field label="Name" htmlFor="acc-name">
            <input
              id="acc-name"
              className={inputClass}
              value={account.name}
              onChange={(e) => patchAccount({ name: e.target.value })}
              placeholder="Ihr Name"
            />
          </Field>
          <Field label="E-Mail" htmlFor="acc-email">
            <input
              id="acc-email"
              type="email"
              className={inputClass}
              value={account.email}
              onChange={(e) => patchAccount({ email: e.target.value })}
              placeholder="name@firma.ch"
            />
          </Field>
          <Field label="Firmenname" htmlFor="acc-company" className="sm:col-span-2">
            <input
              id="acc-company"
              className={inputClass}
              value={state.company.name}
              onChange={(e) =>
                update((p) => ({
                  ...p,
                  company: { ...p.company, name: e.target.value },
                  account: p.account
                    ? { ...p.account, companyName: e.target.value }
                    : p.account,
                }))
              }
              placeholder="Ihre Firma"
            />
          </Field>
        </div>
      </Card>

      <Card className="mt-5 p-6">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="font-semibold text-ink-900">Paket</h2>
            <p className="mt-1 text-sm text-ink-500">
              Aktuell: <span className="font-medium text-ink-800">{plan.name}</span>
            </p>
          </div>
          <Button href="/pricing" variant="outline">
            Paket ändern
          </Button>
        </div>
      </Card>

      <Card className="mt-5 p-6">
        <h2 className="font-semibold text-ink-900">Verbindungen</h2>
        <ul className="mt-4 divide-y divide-line">
          {connections.map((c) => (
            <li
              key={c.label}
              className="flex items-center justify-between py-3 text-sm"
            >
              <span className="text-ink-600">{c.label}</span>
              <Badge tone={c.tone} dot>
                {c.value}
              </Badge>
            </li>
          ))}
        </ul>
        <p className="mt-3 text-xs text-ink-400">
          v0.1 läuft im Foundation-Modus: Anmeldung, Zahlung und E-Mail sind noch
          nicht live verbunden. Es wird nichts vorgetäuscht.
        </p>
      </Card>

      {/* Danger zone */}
      <Card className="mt-5 border-rose-500/30 p-6">
        <h2 className="font-semibold text-ink-900">Büro zurücksetzen</h2>
        <p className="mt-1 text-sm text-ink-500">
          Löscht alle lokal gespeicherten Daten dieses Büros (im Browser) und
          startet die Einrichtung neu.
        </p>
        {confirming ? (
          <div className="mt-4 flex flex-wrap items-center gap-3">
            <span className="text-sm text-ink-700">Wirklich zurücksetzen?</span>
            <Button
              variant="danger"
              onClick={() => {
                reset();
                setConfirming(false);
                router.push("/dashboard");
              }}
            >
              Ja, zurücksetzen
            </Button>
            <Button variant="ghost" onClick={() => setConfirming(false)}>
              Abbrechen
            </Button>
          </div>
        ) : (
          <Button
            variant="outline"
            className="mt-4 border-rose-500/40 text-rose-500 hover:bg-rose-500/10"
            onClick={() => setConfirming(true)}
          >
            Büro zurücksetzen
          </Button>
        )}
      </Card>
    </div>
  );
}
