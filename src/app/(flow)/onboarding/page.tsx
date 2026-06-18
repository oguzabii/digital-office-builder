"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useOfficeState } from "@/components/providers/OfficeStateProvider";
import { Button } from "@/components/ui/Button";
import { Field, inputClass, selectClass } from "@/components/ui/Field";
import { Icon } from "@/components/ui/Icon";
import { cn } from "@/lib/cn";
import {
  CATEGORIES,
  getCategory,
  instantiateCategory,
} from "@/lib/business-categories";
import {
  RULE_TYPES,
  type RuleType,
  type Service,
  type ServiceUnit,
  UNIT_LABELS,
  makeRule,
  makeService,
  ruleTypeMeta,
} from "@/lib/pricing-rules";
import { TEMPLATE_PRESETS, templateFromPreset } from "@/lib/offer-templates";
import { formatMoney } from "@/lib/pricing";

const STEP_TITLES = [
  "Was für ein Geschäft ist das?",
  "Firmendaten",
  "Was bieten Sie an?",
  "Wie funktioniert Ihre Preisgestaltung?",
  "Add-ons & Extras",
  "Offerten-Vorlage",
  "Büro aktivieren",
];
const TOTAL = STEP_TITLES.length;

const SERVICE_UNITS: ServiceUnit[] = ["job", "hour", "room", "m2", "item", "package"];
const BASE_RULE_TYPES = RULE_TYPES.filter((r) => r.isBase);
const ADDON_RULE_TYPES = RULE_TYPES.filter((r) => r.canBeGlobal);

export default function OnboardingPage() {
  const router = useRouter();
  const { ready, state, update } = useOfficeState();
  const [step, setStep] = useState(0);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (ready) setStep((s) => (s === 0 ? state.onboardingStep : s));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ready]);

  function goTo(next: number) {
    const clamped = Math.max(0, Math.min(TOTAL - 1, next));
    setStep(clamped);
    update({ onboardingStep: clamped });
  }

  const activeServices = state.services.filter((s) => s.active);
  const canNext = (() => {
    if (step === 0) return state.company.category !== "";
    if (step === 1) return state.company.name.trim() !== "";
    if (step === 2) return activeServices.some((s) => s.name.trim() !== "");
    if (step === 3)
      return state.pricingRules.some(
        (r) => ruleTypeMeta(r.type).isBase && r.amount > 0,
      );
    return true;
  })();

  if (!ready) {
    return (
      <div className="flex flex-1 items-center justify-center text-sm text-ink-400">
        Büro wird geladen…
      </div>
    );
  }

  /* ---------------------------------------------------------- mutations */

  function selectCategory(id: string) {
    update((p) => {
      const cat = getCategory(id);
      const next = { ...p, company: { ...p.company, category: id } };
      if (cat && p.services.length === 0) {
        const seeded = instantiateCategory(cat);
        next.services = seeded.services;
        next.pricingRules = seeded.rules;
      }
      if (cat && !p.offerTemplate.configured) {
        next.offerTemplate = templateFromPreset(cat.templatePreset);
      }
      return next;
    });
  }

  function addService() {
    update((p) => ({
      ...p,
      services: [
        ...p.services,
        makeService({ name: "", unit: "job", category: p.company.category }),
      ],
    }));
  }
  function updateService(id: string, patch: Partial<Service>) {
    update((p) => ({
      ...p,
      services: p.services.map((s) => (s.id === id ? { ...s, ...patch } : s)),
    }));
  }
  function removeService(id: string) {
    update((p) => ({
      ...p,
      services: p.services.filter((s) => s.id !== id),
      pricingRules: p.pricingRules.filter((r) => r.serviceId !== id),
    }));
  }

  function setBaseRule(service: Service, patch: { type?: RuleType; amount?: number }) {
    update((p) => {
      const existing = p.pricingRules.find(
        (r) => r.serviceId === service.id && ruleTypeMeta(r.type).isBase,
      );
      if (existing) {
        const type = patch.type ?? existing.type;
        return {
          ...p,
          pricingRules: p.pricingRules.map((r) =>
            r.id === existing.id
              ? {
                  ...r,
                  type,
                  unit: ruleTypeMeta(type).unit,
                  amount: patch.amount ?? r.amount,
                }
              : r,
          ),
        };
      }
      const type = patch.type ?? "fixed_price";
      return {
        ...p,
        pricingRules: [
          ...p.pricingRules,
          makeRule({
            serviceId: service.id,
            name: service.name || "Preis",
            type,
            amount: patch.amount ?? 0,
            currency: p.company.currency,
          }),
        ],
      };
    });
  }

  function addAddOn() {
    update((p) => ({
      ...p,
      pricingRules: [
        ...p.pricingRules,
        makeRule({ serviceId: null, name: "", type: "add_on", amount: 0, currency: p.company.currency }),
      ],
    }));
  }
  function updateRule(id: string, patch: { name?: string; type?: RuleType; amount?: number }) {
    update((p) => ({
      ...p,
      pricingRules: p.pricingRules.map((r) =>
        r.id === id
          ? {
              ...r,
              ...patch,
              unit: patch.type ? ruleTypeMeta(patch.type).unit : r.unit,
            }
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

  const globalAddOns = state.pricingRules.filter((r) => r.serviceId === null);

  /* -------------------------------------------------------------- render */

  return (
    <div className="mx-auto w-full max-w-3xl flex-1 px-5 py-10">
      <div className="flex items-center justify-between text-sm">
        <span className="font-medium text-brand-600">
          Schritt {step + 1} von {TOTAL}
        </span>
        <span className="text-ink-400">
          {getCategory(state.company.category)?.label ?? "Neues Büro"}
        </span>
      </div>
      <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-ink-100">
        <div
          className="h-full rounded-full bg-brand-600 transition-all"
          style={{ width: `${((step + 1) / TOTAL) * 100}%` }}
        />
      </div>

      <h1 className="mt-7 text-2xl font-semibold tracking-tight text-ink-900">
        {STEP_TITLES[step]}
      </h1>

      <div className="mt-6">
        {step === 0 && StepCategory()}
        {step === 1 && StepBasics()}
        {step === 2 && StepServices()}
        {step === 3 && StepPricing()}
        {step === 4 && StepAddOns()}
        {step === 5 && StepTemplate()}
        {step === 6 && StepActivate()}
      </div>

      {step < 6 && (
        <div className="mt-10 flex items-center justify-between border-t border-line pt-6">
          {step === 0 ? (
            <Button href="/select-plan" variant="ghost">
              Zurück
            </Button>
          ) : (
            <Button variant="ghost" onClick={() => goTo(step - 1)}>
              Zurück
            </Button>
          )}
          <Button onClick={() => goTo(step + 1)} disabled={!canNext}>
            Weiter
            <Icon name="arrow-right" size={18} />
          </Button>
        </div>
      )}
    </div>
  );

  /* ---------------------------------------------------------- step bodies */

  function StepCategory() {
    return (
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        {CATEGORIES.map((cat) => {
          const active = state.company.category === cat.id;
          return (
            <button
              key={cat.id}
              type="button"
              onClick={() => selectCategory(cat.id)}
              className={cn(
                "flex items-start gap-3 rounded-card border p-4 text-left transition-all",
                active
                  ? "border-brand-400 bg-brand-50/60 ring-2 ring-brand-200"
                  : "border-line bg-surface hover:border-ink-300",
              )}
            >
              <span className="text-2xl" aria-hidden>
                {cat.glyph}
              </span>
              <span>
                <span className="block font-medium text-ink-900">{cat.label}</span>
                <span className="mt-0.5 block text-sm text-ink-500">
                  {cat.description}
                </span>
              </span>
            </button>
          );
        })}
      </div>
    );
  }

  function StepBasics() {
    return (
      <div className="grid max-w-xl gap-4 sm:grid-cols-2">
        <Field label="Firmenname" htmlFor="c-name" className="sm:col-span-2">
          <input
            id="c-name"
            className={inputClass}
            value={state.company.name}
            onChange={(e) =>
              update((p) => ({ ...p, company: { ...p.company, name: e.target.value } }))
            }
            placeholder="Ihre Firma"
          />
        </Field>
        <Field label="Region / Ort" htmlFor="c-region">
          <input
            id="c-region"
            className={inputClass}
            value={state.company.region}
            onChange={(e) =>
              update((p) => ({ ...p, company: { ...p.company, region: e.target.value } }))
            }
            placeholder="z. B. Zürich"
          />
        </Field>
        <Field label="Sprache" htmlFor="c-lang">
          <select
            id="c-lang"
            className={selectClass}
            value={state.company.language}
            onChange={(e) =>
              update((p) => ({ ...p, company: { ...p.company, language: e.target.value } }))
            }
          >
            <option value="de">Deutsch</option>
            <option value="en">English</option>
            <option value="tr">Türkçe</option>
          </select>
        </Field>
        <Field label="Währung" htmlFor="c-currency">
          <select
            id="c-currency"
            className={selectClass}
            value={state.company.currency}
            onChange={(e) =>
              update((p) => ({ ...p, company: { ...p.company, currency: e.target.value } }))
            }
          >
            <option value="CHF">CHF</option>
            <option value="EUR">EUR</option>
            <option value="USD">USD</option>
            <option value="GBP">GBP</option>
          </select>
        </Field>
      </div>
    );
  }

  function StepServices() {
    return (
      <div>
        <p className="text-sm text-ink-500">
          Diese Leistungen schlagen wir für Ihr Geschäft vor. Bearbeiten,
          entfernen oder ergänzen Sie sie.
        </p>
        <div className="mt-4 space-y-3">
          {state.services.map((service) => (
            <div
              key={service.id}
              className="flex flex-wrap items-center gap-2 rounded-2xl border border-line bg-surface p-3"
            >
              <input
                className={cn(inputClass, "h-10 flex-1 min-w-[160px]")}
                value={service.name}
                onChange={(e) => updateService(service.id, { name: e.target.value })}
                placeholder="Leistungsname"
              />
              <select
                className={cn(selectClass, "h-10 w-32")}
                value={service.unit}
                onChange={(e) =>
                  updateService(service.id, { unit: e.target.value as ServiceUnit })
                }
              >
                {SERVICE_UNITS.map((u) => (
                  <option key={u} value={u}>
                    {UNIT_LABELS[u]}
                  </option>
                ))}
              </select>
              <button
                type="button"
                onClick={() => removeService(service.id)}
                className="grid h-10 w-10 place-items-center rounded-xl text-ink-400 hover:bg-rose-500/10 hover:text-rose-500"
                aria-label="Leistung entfernen"
              >
                <Icon name="trash" size={17} />
              </button>
            </div>
          ))}
          {state.services.length === 0 && (
            <p className="rounded-xl border border-dashed border-line px-3 py-6 text-center text-sm text-ink-400">
              Noch keine Leistungen. Fügen Sie Ihre erste Leistung hinzu.
            </p>
          )}
        </div>
        <Button variant="outline" className="mt-4" onClick={addService}>
          <Icon name="plus" size={16} /> Leistung hinzufügen
        </Button>
      </div>
    );
  }

  function StepPricing() {
    return (
      <div>
        <p className="text-sm text-ink-500">
          Legen Sie für jede Leistung fest, wie der Preis berechnet wird.
        </p>
        <div className="mt-4 space-y-3">
          {activeServices
            .filter((s) => s.name.trim() !== "")
            .map((service) => {
              const rule = state.pricingRules.find(
                (r) => r.serviceId === service.id && ruleTypeMeta(r.type).isBase,
              );
              const type = rule?.type ?? "fixed_price";
              return (
                <div
                  key={service.id}
                  className="flex flex-wrap items-center gap-2 rounded-2xl border border-line bg-surface p-3"
                >
                  <span className="min-w-[140px] flex-1 text-sm font-medium text-ink-800">
                    {service.name}
                  </span>
                  <select
                    className={cn(selectClass, "h-10 w-40")}
                    value={type}
                    onChange={(e) =>
                      setBaseRule(service, { type: e.target.value as RuleType })
                    }
                  >
                    {BASE_RULE_TYPES.map((t) => (
                      <option key={t.type} value={t.type}>
                        {t.label}
                      </option>
                    ))}
                  </select>
                  <div className="flex items-center gap-1.5">
                    <input
                      type="number"
                      min={0}
                      className={cn(inputClass, "h-10 w-28")}
                      value={rule?.amount || ""}
                      onChange={(e) =>
                        setBaseRule(service, {
                          amount: Number(e.target.value) || 0,
                        })
                      }
                      placeholder="0"
                    />
                    <span className="text-xs text-ink-400">
                      {state.company.currency}/{UNIT_LABELS[ruleTypeMeta(type).unit]}
                    </span>
                  </div>
                </div>
              );
            })}
          {activeServices.filter((s) => s.name.trim() !== "").length === 0 && (
            <p className="rounded-xl border border-dashed border-line px-3 py-6 text-center text-sm text-ink-400">
              Definieren Sie zuerst Leistungen (Schritt zurück).
            </p>
          )}
        </div>
      </div>
    );
  }

  function StepAddOns() {
    return (
      <div>
        <p className="text-sm text-ink-500">
          Extras, die zu einer Offerte hinzugefügt werden können — z. B. Balkon,
          Express oder Anfahrt.
        </p>
        <div className="mt-4 space-y-3">
          {globalAddOns.map((rule) => (
            <div
              key={rule.id}
              className="flex flex-wrap items-center gap-2 rounded-2xl border border-line bg-surface p-3"
            >
              <input
                className={cn(inputClass, "h-10 flex-1 min-w-[140px]")}
                value={rule.name}
                onChange={(e) => updateRule(rule.id, { name: e.target.value })}
                placeholder="Name (z. B. Balkon)"
              />
              <select
                className={cn(selectClass, "h-10 w-40")}
                value={rule.type}
                onChange={(e) => updateRule(rule.id, { type: e.target.value as RuleType })}
              >
                {ADDON_RULE_TYPES.map((t) => (
                  <option key={t.type} value={t.type}>
                    {t.label}
                  </option>
                ))}
              </select>
              {rule.type !== "custom_note" && (
                <div className="flex items-center gap-1.5">
                  <input
                    type="number"
                    min={0}
                    className={cn(inputClass, "h-10 w-24")}
                    value={rule.amount || ""}
                    onChange={(e) =>
                      updateRule(rule.id, { amount: Number(e.target.value) || 0 })
                    }
                    placeholder="0"
                  />
                  <span className="text-xs text-ink-400">
                    {rule.type === "percentage_surcharge" ? "%" : state.company.currency}
                  </span>
                </div>
              )}
              <button
                type="button"
                onClick={() => removeRule(rule.id)}
                className="grid h-10 w-10 place-items-center rounded-xl text-ink-400 hover:bg-rose-500/10 hover:text-rose-500"
                aria-label="Add-on entfernen"
              >
                <Icon name="trash" size={17} />
              </button>
            </div>
          ))}
          {globalAddOns.length === 0 && (
            <p className="rounded-xl border border-dashed border-line px-3 py-6 text-center text-sm text-ink-400">
              Noch keine Add-ons. Optional — Sie können später welche hinzufügen.
            </p>
          )}
        </div>
        <Button variant="outline" className="mt-4" onClick={addAddOn}>
          <Icon name="plus" size={16} /> Add-on hinzufügen
        </Button>
      </div>
    );
  }

  function StepTemplate() {
    const tpl = state.offerTemplate;
    return (
      <div className="space-y-5">
        <p className="text-sm text-ink-500">
          Basierend auf Ihrem Geschäft haben wir eine Offerten-Vorlage
          vorbereitet. Passen Sie den Text an und übernehmen Sie ihn.
        </p>

        <div className="flex flex-wrap gap-2">
          {TEMPLATE_PRESETS.map((preset) => (
            <button
              key={preset.id}
              type="button"
              onClick={() =>
                update((p) => ({
                  ...p,
                  offerTemplate: {
                    ...templateFromPreset(preset.id),
                    configured: p.offerTemplate.configured,
                  },
                }))
              }
              className={cn(
                "inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-medium",
                tpl.presetId === preset.id
                  ? "border-brand-300 bg-brand-50 text-brand-700"
                  : "border-line text-ink-600 hover:border-ink-300",
              )}
            >
              <span>{preset.glyph}</span> {preset.label}
            </button>
          ))}
        </div>

        <Field label="Einleitung" htmlFor="t-intro">
          <textarea
            id="t-intro"
            rows={2}
            className={cn(inputClass, "h-auto py-2.5")}
            value={tpl.intro}
            onChange={(e) =>
              update((p) => ({ ...p, offerTemplate: { ...p.offerTemplate, intro: e.target.value } }))
            }
          />
        </Field>
        <Field label="Konditionen / Bedingungen" htmlFor="t-terms">
          <textarea
            id="t-terms"
            rows={2}
            className={cn(inputClass, "h-auto py-2.5")}
            value={tpl.terms}
            onChange={(e) =>
              update((p) => ({ ...p, offerTemplate: { ...p.offerTemplate, terms: e.target.value } }))
            }
          />
        </Field>
        <Field label="Fusszeile" htmlFor="t-footer">
          <input
            id="t-footer"
            className={inputClass}
            value={tpl.footer}
            onChange={(e) =>
              update((p) => ({ ...p, offerTemplate: { ...p.offerTemplate, footer: e.target.value } }))
            }
          />
        </Field>

        <div className="flex items-center gap-3">
          <Button
            variant="outline"
            onClick={() =>
              update((p) => ({ ...p, offerTemplate: { ...p.offerTemplate, configured: true } }))
            }
          >
            Vorlage übernehmen
          </Button>
          {tpl.configured && (
            <span className="inline-flex items-center gap-1.5 text-sm text-mint-500">
              <Icon name="check" size={16} /> Übernommen
            </span>
          )}
        </div>
      </div>
    );
  }

  function StepActivate() {
    function activate() {
      update((p) => ({
        ...p,
        activated: true,
        onboardingCompleted: true,
        onboardingStep: TOTAL - 1,
      }));
      router.push("/dashboard");
    }

    const cat = getCategory(state.company.category);
    const baseRule = (serviceId: string) =>
      state.pricingRules.find(
        (r) => r.serviceId === serviceId && ruleTypeMeta(r.type).isBase,
      );

    return (
      <div>
        <div className="rounded-card border border-line bg-surface p-6 shadow-soft">
          <div className="flex items-center justify-between">
            <h2 className="font-semibold text-ink-900">Ihr Büro im Überblick</h2>
            <span className="text-sm text-ink-400">{cat?.label}</span>
          </div>
          <dl className="mt-4 grid grid-cols-2 gap-x-6 gap-y-3 text-sm">
            <SummaryRow label="Firma" value={state.company.name || "—"} />
            <SummaryRow label="Region" value={state.company.region || "—"} />
            <SummaryRow label="Leistungen" value={`${activeServices.length}`} />
            <SummaryRow label="Add-ons" value={`${globalAddOns.length}`} />
            <SummaryRow
              label="Offerten-Vorlage"
              value={state.offerTemplate.configured ? "Bereit" : "Offen"}
            />
            <SummaryRow label="Währung" value={state.company.currency} />
          </dl>

          {activeServices.length > 0 && (
            <div className="mt-5 border-t border-line pt-4">
              <p className="text-xs font-medium uppercase tracking-wide text-ink-400">
                Leistungen & Preise
              </p>
              <ul className="mt-2 space-y-1.5 text-sm">
                {activeServices.slice(0, 6).map((s) => {
                  const r = baseRule(s.id);
                  return (
                    <li key={s.id} className="flex justify-between gap-3">
                      <span className="text-ink-700">{s.name}</span>
                      <span className="font-medium text-ink-900">
                        {r ? formatMoney(r.amount, state.company.currency) : "—"}
                      </span>
                    </li>
                  );
                })}
              </ul>
            </div>
          )}
        </div>

        <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <Button variant="ghost" onClick={() => goTo(5)}>
            Zurück
          </Button>
          <Button size="lg" onClick={activate}>
            Büro aktivieren
            <Icon name="arrow-right" size={18} />
          </Button>
        </div>
      </div>
    );
  }
}

function SummaryRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between gap-3 border-b border-line/70 pb-2">
      <dt className="text-ink-500">{label}</dt>
      <dd className="font-medium text-ink-900">{value}</dd>
    </div>
  );
}
