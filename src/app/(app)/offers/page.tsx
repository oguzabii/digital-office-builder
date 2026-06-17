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
import { getPlan, formatChf } from "@/lib/pricing";

export default function OffersPage() {
  const { ready, state, update } = useOfficeState();
  const plan = getPlan(state.planId);
  const locked = plan.limits.templates === 0;
  const company = state.company.name.trim() || "Ihre Firma";

  if (!ready) {
    return (
      <div className="mx-auto max-w-4xl px-5 py-16 text-sm text-ink-400">
        Offerten werden geladen…
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-4xl px-5 py-8 sm:px-6">
      <PageHeader
        title="Offerten-Vorlagen"
        description="Vorlagen für Angebote und PDFs. Der Offerten-Assistent nutzt sie zusammen mit Ihren Preisregeln."
      >
        <Badge tone={state.offerTemplate.configured ? "live" : "neutral"} dot>
          {state.offerTemplate.configured ? "Bereit" : "Offen"}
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
                Offerten-Vorlagen ab dem Starter-Paket
              </h2>
              <p className="text-sm text-ink-500">
                Im Free-Paket ist noch keine Vorlage enthalten.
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
        <div className="mt-6 grid gap-5 lg:grid-cols-2">
          <Card className="p-6">
            <h2 className="font-semibold text-ink-900">Vorlage</h2>
            <p className="mt-1 text-sm text-ink-500">
              {plan.limits.templates} Vorlage(n) in Ihrem {plan.name}-Paket.
            </p>
            <div className="mt-5">
              <Field label="Name der Vorlage" htmlFor="tpl-name">
                <input
                  id="tpl-name"
                  className={inputClass}
                  value={state.offerTemplate.name}
                  onChange={(e) =>
                    update((p) => ({
                      ...p,
                      offerTemplate: {
                        ...p.offerTemplate,
                        name: e.target.value,
                      },
                    }))
                  }
                  placeholder="z. B. Standard-Offerte"
                />
              </Field>
            </div>
            <div className="mt-5 flex items-center gap-3">
              <Button
                onClick={() =>
                  update((p) => ({
                    ...p,
                    offerTemplate: {
                      ...p.offerTemplate,
                      configured: true,
                      name: p.offerTemplate.name || "Standard-Offerte",
                    },
                  }))
                }
              >
                Vorlage speichern
              </Button>
              {state.offerTemplate.configured && (
                <span className="inline-flex items-center gap-1.5 text-sm text-mint-500">
                  <Icon name="check" size={16} /> Gespeichert
                </span>
              )}
            </div>
          </Card>

          {/* Offer preview */}
          <Card className="overflow-hidden p-0">
            <div className="border-b border-line bg-ink-50 px-5 py-3 text-xs font-medium uppercase tracking-wide text-ink-400">
              Vorschau
            </div>
            <div className="p-6">
              <div className="flex items-center justify-between">
                <p className="text-lg font-semibold text-ink-900">{company}</p>
                <span className="text-xs text-ink-400">
                  {state.offerTemplate.name || "Standard-Offerte"}
                </span>
              </div>
              <p className="mt-1 text-xs text-ink-400">Offerte · Entwurf</p>
              <div className="mt-5 space-y-2 text-sm">
                <PreviewRow
                  label="Grundpreis"
                  value={formatChf(state.pricingRules.basePrice || 0)}
                />
                <PreviewRow
                  label="Stundensatz"
                  value={`${formatChf(state.pricingRules.hourlyRate || 0)} / Std.`}
                />
                <PreviewRow
                  label="Eil-Zuschlag"
                  value={`${state.pricingRules.rushSurcharge || 0} %`}
                />
              </div>
              <div className="mt-5 border-t border-line pt-4 text-xs text-ink-400">
                Wird vom Offerten-Assistenten vorbereitet — zur Freigabe durch
                Sie.
              </div>
            </div>
          </Card>
        </div>
      )}

      {!locked && (
        <Notice tone="warn" className="mt-5" title="PDF-Erstellung noch nicht live">
          In v0.1 wird noch kein echtes PDF erzeugt oder versendet. Die Vorlage
          und Vorschau dienen der Vorbereitung.
        </Notice>
      )}
    </div>
  );
}

function PreviewRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between border-b border-line/60 pb-2">
      <span className="text-ink-500">{label}</span>
      <span className="font-medium text-ink-900">{value}</span>
    </div>
  );
}
