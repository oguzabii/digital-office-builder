"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useOfficeState } from "@/components/providers/OfficeStateProvider";
import { Button } from "@/components/ui/Button";
import { Field, inputClass } from "@/components/ui/Field";
import { Notice } from "@/components/ui/Notice";
import { Icon } from "@/components/ui/Icon";
import { cn } from "@/lib/cn";
import { OFFICE_TYPES } from "@/lib/office-state";
import { getPlan } from "@/lib/pricing";
import { WORKERS, isWorkerAvailable } from "@/lib/workers";
import { getDepartment } from "@/lib/departments";

const STEP_TITLES = [
  "Wählen Sie Ihren Bürotyp",
  "Firmendaten",
  "Wählen Sie Ihre KI-Mitarbeiter",
  "Verbinden Sie Ihre Mailbox",
  "Bereiten Sie Ihre Offerten-Vorlage vor",
  "Legen Sie Ihre Preisregeln fest",
  "Büro aktivieren",
];

const TOTAL = STEP_TITLES.length;

export default function OnboardingPage() {
  const router = useRouter();
  const { ready, state, update } = useOfficeState();
  const [step, setStep] = useState(0);
  const plan = getPlan(state.planId);

  useEffect(() => {
    // Pick up the persisted onboarding step once state has loaded (one-time sync).
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (ready) setStep((s) => (s === 0 ? state.onboardingStep : s));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ready]);

  function goTo(next: number) {
    const clamped = Math.max(0, Math.min(TOTAL - 1, next));
    setStep(clamped);
    update({ onboardingStep: clamped });
  }

  const canNext = (() => {
    if (step === 0) return state.company.officeType !== "";
    if (step === 1) return state.company.name.trim() !== "";
    if (step === 2) return state.selectedWorkerIds.length >= 1;
    return true;
  })();

  if (!ready) {
    return (
      <div className="flex flex-1 items-center justify-center text-sm text-ink-400">
        Büro wird geladen…
      </div>
    );
  }

  return (
    <div className="mx-auto w-full max-w-3xl flex-1 px-5 py-10">
      {/* Progress */}
      <div className="flex items-center justify-between text-sm">
        <span className="font-medium text-brand-600">
          Schritt {step + 1} von {TOTAL}
        </span>
        <span className="text-ink-400">{plan.name}-Paket</span>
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
        {step === 0 && StepOfficeType()}
        {step === 1 && StepCompany()}
        {step === 2 && StepWorkers()}
        {step === 3 && StepMailbox()}
        {step === 4 && StepOffer()}
        {step === 5 && StepPricing()}
        {step === 6 && StepActivate()}
      </div>

      {/* Footer nav */}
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

  /* ----------------------------------------------------------- step bodies */

  function StepOfficeType() {
    return (
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        {OFFICE_TYPES.map((type) => {
          const active = state.company.officeType === type.id;
          return (
            <button
              key={type.id}
              type="button"
              onClick={() =>
                update((p) => ({
                  ...p,
                  company: { ...p.company, officeType: type.id },
                }))
              }
              className={cn(
                "flex items-start gap-3 rounded-card border p-4 text-left transition-all",
                active
                  ? "border-brand-400 bg-brand-50/60 ring-2 ring-brand-200"
                  : "border-line bg-surface hover:border-ink-300",
              )}
            >
              <span className="text-2xl" aria-hidden>
                {type.glyph}
              </span>
              <span>
                <span className="block font-medium text-ink-900">
                  {type.labelDe}
                </span>
                <span className="mt-0.5 block text-sm text-ink-500">
                  {type.description}
                </span>
              </span>
            </button>
          );
        })}
      </div>
    );
  }

  function StepCompany() {
    return (
      <div className="max-w-md space-y-4">
        <Field label="Firmenname" htmlFor="company-name">
          <input
            id="company-name"
            className={inputClass}
            value={state.company.name}
            onChange={(e) =>
              update((p) => ({
                ...p,
                company: { ...p.company, name: e.target.value },
              }))
            }
            placeholder="Ihre Firma"
          />
        </Field>
        <Notice tone="info">
          Diese Angaben erscheinen später in Ihrem Büro, auf Offerten und im
          Dashboard.
        </Notice>
      </div>
    );
  }

  function StepWorkers() {
    const limit = plan.limits.workers;
    const count = state.selectedWorkerIds.length;
    const atLimit = count >= limit;

    function toggle(id: string) {
      update((p) => {
        const has = p.selectedWorkerIds.includes(id);
        if (has) {
          return {
            ...p,
            selectedWorkerIds: p.selectedWorkerIds.filter((x) => x !== id),
          };
        }
        if (p.selectedWorkerIds.length >= getPlan(p.planId).limits.workers) {
          return p;
        }
        return { ...p, selectedWorkerIds: [...p.selectedWorkerIds, id] };
      });
    }

    return (
      <div>
        <div className="flex items-center justify-between">
          <p className="text-sm text-ink-500">
            Wählen Sie die Mitarbeiter für Ihr Büro.
          </p>
          <span
            className={cn(
              "text-sm font-medium",
              atLimit ? "text-amber-500" : "text-ink-600",
            )}
          >
            {count} / {limit} gewählt
          </span>
        </div>

        <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
          {WORKERS.map((worker) => {
            const available = isWorkerAvailable(worker, state.planId);
            const selected = state.selectedWorkerIds.includes(worker.id);
            const dept = getDepartment(worker.department);
            const disabled = !available || (!selected && atLimit);
            return (
              <button
                key={worker.id}
                type="button"
                disabled={!available}
                onClick={() => toggle(worker.id)}
                className={cn(
                  "flex items-start gap-3 rounded-card border p-4 text-left transition-all",
                  selected
                    ? "border-brand-400 bg-brand-50/60 ring-2 ring-brand-200"
                    : "border-line bg-surface",
                  !available && "opacity-60",
                  available && !selected && !disabled && "hover:border-ink-300",
                  disabled && available && "cursor-not-allowed opacity-70",
                )}
              >
                <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-ink-100 text-xl">
                  {worker.avatar}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="flex items-center justify-between gap-2">
                    <span className="truncate font-medium text-ink-900">
                      {worker.labelDe}
                    </span>
                    {available ? (
                      <span
                        className={cn(
                          "grid h-5 w-5 shrink-0 place-items-center rounded-full border",
                          selected
                            ? "border-brand-500 bg-brand-500 text-white"
                            : "border-ink-300 text-transparent",
                        )}
                      >
                        <Icon name="check" size={13} />
                      </span>
                    ) : (
                      <Icon name="lock" size={15} className="text-ink-400" />
                    )}
                  </span>
                  <span className="text-xs text-ink-400">{dept.nameDe}</span>
                  <span className="mt-1 block text-sm text-ink-500">
                    {available
                      ? worker.description
                      : `Verfügbar ab dem ${getPlan(worker.minPlan).name}-Paket.`}
                  </span>
                </span>
              </button>
            );
          })}
        </div>

        {atLimit && (
          <p className="mt-4 text-sm text-amber-500">
            Sie haben das Limit Ihres Pakets erreicht. Entfernen Sie einen
            Mitarbeiter oder wählen Sie ein höheres Paket.
          </p>
        )}
      </div>
    );
  }

  function StepMailbox() {
    return (
      <div className="max-w-md space-y-4">
        <Field label="E-Mail-Adresse des Büros" htmlFor="mb-address">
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
            placeholder="z. B. Gmail, Outlook, IMAP"
          />
        </Field>

        <div className="flex flex-wrap gap-2">
          <Button
            variant="outline"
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
            <span className="inline-flex items-center gap-1.5 text-sm text-mint-500">
              <Icon name="check" size={16} /> Vorgemerkt
            </span>
          )}
        </div>

        <Notice tone="warn" title="Noch keine echte E-Mail-Verbindung">
          In v0.1 wird keine echte Mailbox verbunden. Ihre Angaben werden lokal
          gespeichert, damit die Einrichtung vorbereitet ist. Die echte
          Verbindung folgt später.
        </Notice>
      </div>
    );
  }

  function StepOffer() {
    return (
      <div className="max-w-md space-y-4">
        <Field label="Name der Offerten-Vorlage" htmlFor="offer-name">
          <input
            id="offer-name"
            className={inputClass}
            value={state.offerTemplate.name}
            onChange={(e) =>
              update((p) => ({
                ...p,
                offerTemplate: { ...p.offerTemplate, name: e.target.value },
              }))
            }
            placeholder="z. B. Standard-Offerte"
          />
        </Field>
        <div className="flex flex-wrap gap-2">
          <Button
            variant="outline"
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
        <Notice tone="info">
          Der Offerten-Assistent nutzt diese Vorlage und Ihre Preisregeln, um
          Angebote vorzubereiten — zur Freigabe durch Sie.
        </Notice>
      </div>
    );
  }

  function StepPricing() {
    const rules = state.pricingRules;
    return (
      <div className="max-w-md space-y-4">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <Field label="Grundpreis (CHF)" htmlFor="p-base">
            <input
              id="p-base"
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
          <Field label="Stundensatz (CHF)" htmlFor="p-hour">
            <input
              id="p-hour"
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
          <Field label="Eil-Zuschlag (%)" htmlFor="p-rush">
            <input
              id="p-rush"
              type="number"
              min={0}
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
        <div className="flex flex-wrap gap-2">
          <Button
            variant="outline"
            onClick={() =>
              update((p) => ({
                ...p,
                pricingRules: { ...p.pricingRules, configured: true },
              }))
            }
          >
            Preisregeln speichern
          </Button>
          {state.pricingRules.configured && (
            <span className="inline-flex items-center gap-1.5 text-sm text-mint-500">
              <Icon name="check" size={16} /> Gespeichert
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

    const summary = [
      { label: "Bürotyp", value: OFFICE_TYPES.find((t) => t.id === state.company.officeType)?.labelDe ?? "—" },
      { label: "Firma", value: state.company.name || "—" },
      { label: "KI-Mitarbeiter", value: `${state.selectedWorkerIds.length}` },
      { label: "Mailbox", value: state.mailbox.configured ? "Vorgemerkt" : "Offen" },
      { label: "Offerten-Vorlage", value: state.offerTemplate.configured ? "Gespeichert" : "Offen" },
      { label: "Preisregeln", value: state.pricingRules.configured ? "Gespeichert" : "Offen" },
    ];

    return (
      <div>
        <div className="rounded-card border border-line bg-surface p-6 shadow-soft">
          <h2 className="font-semibold text-ink-900">Ihr Büro im Überblick</h2>
          <dl className="mt-4 grid grid-cols-2 gap-x-6 gap-y-3 text-sm">
            {summary.map((row) => (
              <div key={row.label} className="flex justify-between gap-3 border-b border-line/70 pb-2">
                <dt className="text-ink-500">{row.label}</dt>
                <dd className="font-medium text-ink-900">{row.value}</dd>
              </div>
            ))}
          </dl>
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
