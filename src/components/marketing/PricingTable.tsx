import Link from "next/link";
import { cn } from "@/lib/cn";
import { ADD_ONS, PLANS, formatChf } from "@/lib/pricing";
import { Icon } from "@/components/ui/Icon";

export function PricingTable({
  showAddOns = true,
  ctaHrefBase = "/signup",
}: {
  showAddOns?: boolean;
  ctaHrefBase?: string;
}) {
  return (
    <div>
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
        {PLANS.map((plan) => (
          <div
            key={plan.id}
            className={cn(
              "flex flex-col rounded-card border bg-surface p-6 shadow-soft",
              plan.highlight
                ? "border-brand-300 ring-2 ring-brand-200"
                : "border-line",
            )}
          >
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-semibold text-ink-900">
                {plan.name}
              </h3>
              {plan.highlight && (
                <span className="rounded-full bg-brand-600 px-2.5 py-1 text-xs font-medium text-white">
                  Beliebt
                </span>
              )}
            </div>

            <div className="mt-4 flex items-baseline gap-1">
              <span className="text-3xl font-semibold tracking-tight text-ink-900">
                {plan.priceMonthly === 0
                  ? "0"
                  : formatChf(plan.priceMonthly)}
              </span>
              <span className="text-sm text-ink-500">
                {plan.priceMonthly === 0 ? "CHF / Monat" : "/ Monat"}
              </span>
            </div>

            <p className="mt-3 min-h-10 text-sm text-ink-500">{plan.tagline}</p>

            <Link
              href={`${ctaHrefBase}?plan=${plan.id}`}
              className={cn(
                "mt-5 inline-flex h-11 items-center justify-center rounded-full px-5 text-sm font-medium transition-colors",
                plan.highlight
                  ? "bg-brand-600 text-white hover:bg-brand-700"
                  : "border border-line bg-surface text-ink-700 hover:bg-ink-50",
              )}
            >
              {plan.id === "free" ? "Kostenlos starten" : "Auswählen"}
            </Link>

            <ul className="mt-6 space-y-2.5 text-sm">
              {plan.features.map((feature) => (
                <li key={feature} className="flex items-start gap-2">
                  <Icon
                    name="check"
                    size={16}
                    className="mt-0.5 text-brand-500"
                  />
                  <span className="text-ink-600">{feature}</span>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>

      {showAddOns && (
        <div className="mt-10">
          <h3 className="text-sm font-semibold uppercase tracking-wide text-ink-500">
            Add-ons
          </h3>
          <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {ADD_ONS.map((addon) => (
              <div
                key={addon.id}
                className="flex items-center justify-between gap-4 rounded-2xl border border-line bg-surface px-4 py-3"
              >
                <div>
                  <p className="text-sm font-medium text-ink-800">
                    {addon.name}
                  </p>
                  <p className="text-xs text-ink-500">{addon.description}</p>
                </div>
                <div className="shrink-0 text-right text-sm font-semibold text-ink-900">
                  {addon.priceMonthly !== undefined
                    ? `${formatChf(addon.priceMonthly)}/Mt.`
                    : formatChf(addon.priceOneTime ?? 0)}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
