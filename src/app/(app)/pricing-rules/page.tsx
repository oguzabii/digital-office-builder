"use client";

import Link from "next/link";
import { useOfficeState } from "@/components/providers/OfficeStateProvider";
import { PageHeader } from "@/components/app-shell/PageHeader";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";
import { Field, inputClass } from "@/components/ui/Field";
import { getPlan, formatChf } from "@/lib/pricing";

const EXAMPLE_HOURS = 3;

export default function PricingRulesPage() {
  const { ready, state, update } = useOfficeState();
  const plan = getPlan(state.planId);
  const tier = plan.pricingRules; // none | basic | advanced
  const locked = tier === "none";
  const advanced = tier === "advanced";
  const rules = state.pricingRules;

  const example =
    rules.basePrice +
    rules.hourlyRate * EXAMPLE_HOURS +
    (rules.basePrice + rules.hourlyRate * EXAMPLE_HOURS) *
      (rules.rushSurcharge / 100);

  if (!ready) {
    return (
      <div className="mx-auto max-w-3xl px-5 py-16 text-sm text-ink-400">
        Preisregeln werden geladen…
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-3xl px-5 py-8 sm:px-6">
      <PageHeader
        title="Preisregeln"
        description="Legen Sie fest, wie der Offerten-Assistent Ihre Preise berechnet."
      >
        <Badge tone={rules.configured ? "live" : "neutral"} dot>
          {rules.configured ? "Aktiv" : "Offen"}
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
                Preisregeln ab dem Starter-Paket
              </h2>
              <p className="text-sm text-ink-500">
                Im Free-Paket sind noch keine Preisregeln enthalten.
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
        <div className="mt-6 space-y-5">
          <Card className="p-6">
            <div className="flex items-center justify-between">
              <h2 className="font-semibold text-ink-900">Regeln</h2>
              <Badge tone="brand">
                {advanced ? "Erweitert" : "Einfach"}
              </Badge>
            </div>
            <div className="mt-5 grid gap-4 sm:grid-cols-3">
              <Field label="Grundpreis (CHF)" htmlFor="r-base">
                <input
                  id="r-base"
                  type="number"
                  min={0}
                  className={inputClass}
                  value={rules.basePrice || ""}
                  onChange={(e) =>
                    update((p) => ({
                      ...p,
                      pricingRules: {
                        ...p.pricingRules,
                        basePrice: Number(e.target.value) || 0,
                      },
                    }))
                  }
                  placeholder="0"
                />
              </Field>
              <Field label="Stundensatz (CHF)" htmlFor="r-hour">
                <input
                  id="r-hour"
                  type="number"
                  min={0}
                  className={inputClass}
                  value={rules.hourlyRate || ""}
                  onChange={(e) =>
                    update((p) => ({
                      ...p,
                      pricingRules: {
                        ...p.pricingRules,
                        hourlyRate: Number(e.target.value) || 0,
                      },
                    }))
                  }
                  placeholder="0"
                />
              </Field>
              <Field
                label="Eil-Zuschlag (%)"
                htmlFor="r-rush"
                hint={advanced ? undefined : "Ab Pro-Paket"}
              >
                <input
                  id="r-rush"
                  type="number"
                  min={0}
                  disabled={!advanced}
                  className={inputClass}
                  value={rules.rushSurcharge || ""}
                  onChange={(e) =>
                    update((p) => ({
                      ...p,
                      pricingRules: {
                        ...p.pricingRules,
                        rushSurcharge: Number(e.target.value) || 0,
                      },
                    }))
                  }
                  placeholder="0"
                />
              </Field>
            </div>
            <div className="mt-5 flex items-center gap-3">
              <Button
                onClick={() =>
                  update((p) => ({
                    ...p,
                    pricingRules: { ...p.pricingRules, configured: true },
                  }))
                }
              >
                Preisregeln speichern
              </Button>
              {rules.configured && (
                <span className="inline-flex items-center gap-1.5 text-sm text-mint-500">
                  <Icon name="check" size={16} /> Gespeichert
                </span>
              )}
            </div>
          </Card>

          <Card className="p-6">
            <h3 className="text-sm font-semibold text-ink-900">
              Beispielrechnung
            </h3>
            <p className="mt-1 text-sm text-ink-500">
              Auftrag mit {EXAMPLE_HOURS} Stunden Aufwand:
            </p>
            <div className="mt-4 flex items-end justify-between">
              <span className="text-sm text-ink-500">
                Grundpreis + {EXAMPLE_HOURS} × Stundensatz
                {advanced && rules.rushSurcharge > 0
                  ? ` + ${rules.rushSurcharge}% Eil`
                  : ""}
              </span>
              <span className="text-2xl font-semibold text-ink-900">
                {formatChf(Math.round(example))}
              </span>
            </div>
          </Card>
        </div>
      )}
    </div>
  );
}
