"use client";

import Link from "next/link";
import { useOfficeState } from "@/components/providers/OfficeStateProvider";
import { PageHeader } from "@/components/app-shell/PageHeader";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";
import { inputClass, selectClass } from "@/components/ui/Field";
import { cn } from "@/lib/cn";
import { getPlan } from "@/lib/pricing";
import {
  RULE_TYPES,
  type PricingRule,
  type RuleType,
  ruleTypeMeta,
} from "@/lib/pricing-rules";

const ADDON_RULE_TYPES = RULE_TYPES.filter((r) => r.canBeGlobal);

export default function PricingRulesPage() {
  const { ready, state, update } = useOfficeState();
  const plan = getPlan(state.planId);
  const locked = plan.pricingRules === "none";
  const currency = state.company.currency;

  function addRule(serviceId: string | null) {
    update((p) => ({
      ...p,
      pricingRules: [
        ...p.pricingRules,
        {
          id: `rule-${Date.now().toString(36)}-${p.pricingRules.length}`,
          serviceId,
          name: "",
          type: serviceId ? ("fixed_price" as RuleType) : ("add_on" as RuleType),
          unit: serviceId ? "job" : "item",
          amount: 0,
          currency,
          active: true,
        },
      ],
    }));
  }
  function updateRule(
    id: string,
    patch: { name?: string; type?: RuleType; amount?: number; active?: boolean },
  ) {
    update((p) => ({
      ...p,
      pricingRules: p.pricingRules.map((r) =>
        r.id === id
          ? { ...r, ...patch, unit: patch.type ? ruleTypeMeta(patch.type).unit : r.unit }
          : r,
      ),
    }));
  }
  function removeRule(id: string) {
    update((p) => ({
      ...p,
      pricingRules: p.pricingRules.filter((r) => r.id !== id),
    }));
  }

  if (!ready) {
    return (
      <div className="mx-auto max-w-4xl px-5 py-16 text-sm text-ink-400">
        Preisregeln werden geladen…
      </div>
    );
  }

  const globalAddOns = state.pricingRules.filter((r) => r.serviceId === null);

  function ruleRow(rule: PricingRule, allowedTypes: typeof RULE_TYPES) {
    return (
      <div
        key={rule.id}
        className={cn(
          "flex flex-wrap items-center gap-2 rounded-xl border p-2.5",
          rule.active ? "border-line bg-surface" : "border-line bg-ink-50 opacity-70",
        )}
      >
        <input
          className={cn(inputClass, "h-9 flex-1 min-w-[130px] text-sm")}
          value={rule.name}
          onChange={(e) => updateRule(rule.id, { name: e.target.value })}
          placeholder="Regelname"
        />
        <select
          className={cn(selectClass, "h-9 w-36 text-sm")}
          value={rule.type}
          onChange={(e) => updateRule(rule.id, { type: e.target.value as RuleType })}
        >
          {allowedTypes.map((t) => (
            <option key={t.type} value={t.type}>
              {t.label}
            </option>
          ))}
        </select>
        {rule.type !== "custom_note" && (
          <div className="flex items-center gap-1">
            <input
              type="number"
              min={0}
              className={cn(inputClass, "h-9 w-24 text-sm")}
              value={rule.amount || ""}
              onChange={(e) =>
                updateRule(rule.id, { amount: Number(e.target.value) || 0 })
              }
              placeholder="0"
            />
            <span className="w-8 text-xs text-ink-400">
              {rule.type === "percentage_surcharge" ? "%" : currency}
            </span>
          </div>
        )}
        <button
          type="button"
          onClick={() => updateRule(rule.id, { active: !rule.active })}
          className="grid h-9 w-9 place-items-center rounded-lg text-ink-400 hover:bg-ink-100"
          title={rule.active ? "Deaktivieren" : "Aktivieren"}
        >
          <Icon name={rule.active ? "check" : "x"} size={15} />
        </button>
        <button
          type="button"
          onClick={() => removeRule(rule.id)}
          className="grid h-9 w-9 place-items-center rounded-lg text-ink-400 hover:bg-rose-500/10 hover:text-rose-500"
          aria-label="Regel entfernen"
        >
          <Icon name="trash" size={16} />
        </button>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-4xl px-5 py-8 sm:px-6">
      <PageHeader
        title="Preisregeln"
        description="Definieren Sie, wie Preise pro Leistung berechnet werden. Diese Regeln werden für Offerten verwendet."
      >
        <Badge tone={state.pricingRules.length > 0 ? "live" : "neutral"} dot>
          {state.pricingRules.length} Regeln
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
      ) : state.services.length === 0 ? (
        <Card className="mt-6 p-6 text-center">
          <p className="text-sm text-ink-500">
            Definieren Sie zuerst Ihre Leistungen im Onboarding, dann können Sie
            hier die Preisregeln festlegen.
          </p>
          <Button href="/onboarding" className="mt-4">
            Zum Onboarding
          </Button>
        </Card>
      ) : (
        <div className="mt-6 space-y-5">
          {state.services.map((service) => {
            const rules = state.pricingRules.filter(
              (r) => r.serviceId === service.id,
            );
            return (
              <Card key={service.id} className="p-5">
                <div className="flex items-center justify-between">
                  <h2 className="font-semibold text-ink-900">{service.name}</h2>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => addRule(service.id)}
                  >
                    <Icon name="plus" size={15} /> Regel
                  </Button>
                </div>
                <div className="mt-3 space-y-2">
                  {rules.length === 0 ? (
                    <p className="text-sm text-ink-400">
                      Noch keine Preisregel für diese Leistung.
                    </p>
                  ) : (
                    rules.map((r) => ruleRow(r, RULE_TYPES))
                  )}
                </div>
              </Card>
            );
          })}

          <Card className="p-5">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="font-semibold text-ink-900">
                  Globale Add-ons & Zuschläge
                </h2>
                <p className="text-xs text-ink-400">
                  Gelten für jede Offerte und können dort ausgewählt werden.
                </p>
              </div>
              <Button variant="ghost" size="sm" onClick={() => addRule(null)}>
                <Icon name="plus" size={15} /> Add-on
              </Button>
            </div>
            <div className="mt-3 space-y-2">
              {globalAddOns.length === 0 ? (
                <p className="text-sm text-ink-400">Noch keine Add-ons.</p>
              ) : (
                globalAddOns.map((r) => ruleRow(r, ADDON_RULE_TYPES))
              )}
            </div>
          </Card>
        </div>
      )}
    </div>
  );
}
