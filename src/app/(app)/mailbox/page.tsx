"use client";

import Link from "next/link";
import { useOfficeState } from "@/components/providers/OfficeStateProvider";
import { PageHeader } from "@/components/app-shell/PageHeader";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";
import { Field, inputClass } from "@/components/ui/Field";
import { Notice } from "@/components/ui/Notice";
import { getPlan } from "@/lib/pricing";

export default function MailboxPage() {
  const { ready, state, update } = useOfficeState();
  const plan = getPlan(state.planId);
  const locked = plan.limits.mailboxes === 0;

  if (!ready) {
    return (
      <div className="mx-auto max-w-3xl px-5 py-16 text-sm text-ink-400">
        Mailbox wird geladen…
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-3xl px-5 py-8 sm:px-6">
      <PageHeader
        title="Mailbox"
        description="Bereiten Sie die Mailbox für Ihr Büro vor. Das Sekretariat sortiert eingehende Nachrichten."
      >
        <Badge tone={state.mailbox.configured ? "live" : "neutral"} dot>
          {state.mailbox.configured ? "Vorgemerkt" : "Offen"}
        </Badge>
      </PageHeader>

      {locked ? (
        <Card className="mt-6 p-6">
          <div className="flex items-center gap-3">
            <span className="grid h-11 w-11 place-items-center rounded-xl bg-ink-100 text-ink-400">
              <Icon name="lock" size={22} />
            </span>
            <div>
              <h2 className="font-semibold text-ink-900">
                Mailbox ab dem Starter-Paket
              </h2>
              <p className="text-sm text-ink-500">
                Im Free-Paket ist noch keine Mailbox-Konfiguration enthalten.
              </p>
            </div>
          </div>
          <Link
            href="/pricing"
            className="mt-4 inline-flex items-center gap-1.5 text-sm font-medium text-brand-600 hover:text-brand-700"
          >
            Pakete ansehen <Icon name="chevron-right" size={16} />
          </Link>
        </Card>
      ) : (
        <>
          <Card className="mt-6 p-6">
            <h2 className="font-semibold text-ink-900">Mailbox-Konfiguration</h2>
            <p className="mt-1 text-sm text-ink-500">
              {plan.limits.mailboxes} Konfiguration(en) in Ihrem {plan.name}-Paket.
            </p>
            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              <Field label="E-Mail-Adresse" htmlFor="mb-address">
                <input
                  id="mb-address"
                  className={inputClass}
                  value={state.mailbox.address}
                  onChange={(e) =>
                    update((p) => ({
                      ...p,
                      mailbox: { ...p.mailbox, address: e.target.value },
                    }))
                  }
                  placeholder="buero@firma.ch"
                />
              </Field>
              <Field label="Anbieter" htmlFor="mb-provider">
                <input
                  id="mb-provider"
                  className={inputClass}
                  value={state.mailbox.provider}
                  onChange={(e) =>
                    update((p) => ({
                      ...p,
                      mailbox: { ...p.mailbox, provider: e.target.value },
                    }))
                  }
                  placeholder="Gmail, Outlook, IMAP…"
                />
              </Field>
            </div>
            <div className="mt-5 flex items-center gap-3">
              <Button
                onClick={() =>
                  update((p) => ({
                    ...p,
                    mailbox: { ...p.mailbox, configured: true },
                  }))
                }
              >
                Mailbox vormerken
              </Button>
              {state.mailbox.configured && (
                <Button
                  variant="ghost"
                  onClick={() =>
                    update((p) => ({
                      ...p,
                      mailbox: { ...p.mailbox, configured: false },
                    }))
                  }
                >
                  Zurücksetzen
                </Button>
              )}
            </div>
          </Card>

          <Notice
            tone="warn"
            className="mt-5"
            title="Keine echte E-Mail-Verbindung"
          >
            In v0.1 wird keine echte Mailbox verbunden. Ihre Angaben werden lokal
            gespeichert, damit die Einrichtung vorbereitet ist. Es werden keine
            E-Mails gesendet oder gelesen.
          </Notice>
        </>
      )}
    </div>
  );
}
