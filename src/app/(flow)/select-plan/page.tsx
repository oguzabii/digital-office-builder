"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useOfficeState } from "@/components/providers/OfficeStateProvider";
import { Button } from "@/components/ui/Button";
import { Notice } from "@/components/ui/Notice";
import { Icon } from "@/components/ui/Icon";
import { cn } from "@/lib/cn";
import {
  PLANS,
  type PlanId,
  formatChf,
  getPlan,
  isValidPlanId,
} from "@/lib/pricing";
import { getBillingStatus, NOT_CONFIGURED_MESSAGE } from "@/lib/billing";

export default function SelectPlanPage() {
  const router = useRouter();
  const { update } = useOfficeState();
  const [selected, setSelected] = useState<PlanId>("free");

  const billing = getBillingStatus();
  const plan = getPlan(selected);
  const isPaid = plan.priceMonthly > 0;

  useEffect(() => {
    const param = new URLSearchParams(window.location.search).get("plan");
    // Intentional one-time read of the URL param after mount.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (param && isValidPlanId(param)) setSelected(param);
  }, []);

  function handleContinue() {
    update({ planId: selected });
    router.push("/onboarding");
  }

  return (
    <div className="mx-auto w-full max-w-5xl flex-1 px-5 py-12">
      <div className="text-center">
        <p className="text-sm font-semibold uppercase tracking-wide text-brand-600">
          Paket wählen
        </p>
        <h1 className="mt-2 text-3xl font-semibold tracking-tight text-ink-900">
          Welches Paket passt zu Ihrem Büro?
        </h1>
        <p className="mt-2 text-sm text-ink-500">
          Sie können Ihr Paket später jederzeit ändern.
        </p>
      </div>

      <div className="mt-10 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
        {PLANS.map((p) => {
          const active = p.id === selected;
          return (
            <button
              key={p.id}
              type="button"
              onClick={() => setSelected(p.id)}
              className={cn(
                "flex flex-col rounded-card border p-4 text-left transition-all",
                active
                  ? "border-brand-400 bg-brand-50/60 ring-2 ring-brand-200"
                  : "border-line bg-surface hover:border-ink-300",
              )}
            >
              <div className="flex items-center justify-between">
                <span className="font-semibold text-ink-900">{p.name}</span>
                <span
                  className={cn(
                    "grid h-5 w-5 place-items-center rounded-full border",
                    active
                      ? "border-brand-500 bg-brand-500 text-white"
                      : "border-ink-300 text-transparent",
                  )}
                >
                  <Icon name="check" size={13} />
                </span>
              </div>
              <div className="mt-2 text-2xl font-semibold text-ink-900">
                {p.priceMonthly === 0 ? "0" : formatChf(p.priceMonthly)}
              </div>
              <div className="text-xs text-ink-400">
                {p.priceMonthly === 0 ? "CHF / Monat" : "/ Monat"}
              </div>
              <p className="mt-3 text-xs text-ink-500">{p.tagline}</p>
            </button>
          );
        })}
      </div>

      <div className="mt-8 rounded-card border border-line bg-surface p-6 shadow-soft">
        <div className="flex flex-col gap-6 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <h2 className="text-lg font-semibold text-ink-900">
              {plan.name}
              {isPaid ? ` · ${formatChf(plan.priceMonthly)} / Monat` : " · Kostenlos"}
            </h2>
            <ul className="mt-3 grid gap-1.5 sm:grid-cols-2">
              {plan.features.map((f) => (
                <li key={f} className="flex items-center gap-2 text-sm text-ink-600">
                  <Icon name="check" size={15} className="text-brand-500" />
                  {f}
                </li>
              ))}
            </ul>
          </div>
          <div className="shrink-0 sm:w-64">
            <Button onClick={handleContinue} fullWidth size="lg">
              {isPaid ? "Büro einrichten" : "Kostenlos starten"}
              <Icon name="arrow-right" size={18} />
            </Button>
          </div>
        </div>

        {isPaid && (
          <Notice
            tone="warn"
            className="mt-6"
            title={billing.configured ? "Zahlung vorbereitet" : NOT_CONFIGURED_MESSAGE}
          >
            {billing.configured
              ? "Stripe ist konfiguriert. In einer späteren Version startet hier der echte Checkout. In v0.1 fahren Sie im Foundation-Modus fort — es wird keine echte Zahlung ausgelöst."
              : "Die Online-Zahlung ist in dieser Umgebung noch nicht verbunden. Sie können Ihr Büro im Foundation-Modus einrichten und das Paket testen — es wird keine echte Zahlung ausgelöst."}
          </Notice>
        )}
      </div>
    </div>
  );
}
