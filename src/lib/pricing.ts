/**
 * Central pricing configuration for Digital Office Builder.
 *
 * This is the single source of truth for plans, limits and add-ons.
 * Never hardcode prices or limits in components — import from here.
 */

export type PlanId = "free" | "starter" | "pro" | "premium" | "business";

export type AskOfficeTier = "none" | "standard" | "pro" | "full";

export type PricingRulesTier = "none" | "basic" | "advanced";

export interface PlanLimits {
  offices: number;
  workers: number;
  mailboxes: number;
  templates: number;
}

export interface Plan {
  id: PlanId;
  name: string;
  /** Monthly price in CHF. 0 for Free. */
  priceMonthly: number;
  /** Short German tagline shown under the plan name. */
  tagline: string;
  limits: PlanLimits;
  pricingRules: PricingRulesTier;
  askOffice: AskOfficeTier;
  /** Marks the recommended plan in the pricing grid. */
  highlight?: boolean;
  /** German feature bullets shown on the pricing card. */
  features: string[];
}

export const CURRENCY = "CHF" as const;

export const PLANS: Plan[] = [
  {
    id: "free",
    name: "Free",
    priceMonthly: 0,
    tagline: "Zum Ausprobieren — ein erstes digitales Büro.",
    limits: { offices: 1, workers: 1, mailboxes: 0, templates: 0 },
    pricingRules: "none",
    askOffice: "none",
    features: [
      "1 Büro",
      "1 KI-Mitarbeiter",
      "Begrenzte Nutzung",
      "Office View (Ansicht)",
      "Kein Ask Office",
    ],
  },
  {
    id: "starter",
    name: "Starter",
    priceMonthly: 19,
    tagline: "Für den Start mit ersten digitalen Abläufen.",
    limits: { offices: 1, workers: 3, mailboxes: 1, templates: 1 },
    pricingRules: "basic",
    askOffice: "none",
    features: [
      "1 Büro",
      "3 KI-Mitarbeiter",
      "1 Mailbox-Konfiguration",
      "1 PDF/Offerten-Vorlage",
      "Einfache Preisregeln",
      "Kein Ask Office",
    ],
  },
  {
    id: "pro",
    name: "Pro",
    priceMonthly: 49,
    tagline: "Das beliebteste Paket für wachsende Büros.",
    limits: { offices: 1, workers: 7, mailboxes: 3, templates: 3 },
    pricingRules: "advanced",
    askOffice: "pro",
    highlight: true,
    features: [
      "1 Büro",
      "7 KI-Mitarbeiter",
      "3 Mailbox-Konfigurationen",
      "3 PDF/Offerten-Vorlagen",
      "Erweiterte Preisregeln",
      "Ask Office aktiviert",
    ],
  },
  {
    id: "premium",
    name: "Premium",
    priceMonthly: 99,
    tagline: "Mehr Automatisierung für anspruchsvolle Büros.",
    limits: { offices: 1, workers: 15, mailboxes: 5, templates: 5 },
    pricingRules: "advanced",
    askOffice: "pro",
    features: [
      "1 Büro",
      "15 KI-Mitarbeiter",
      "5 Mailbox-Konfigurationen",
      "5 PDF/Offerten-Vorlagen",
      "Erweiterte Automatisierung",
      "Ask Office Pro",
    ],
  },
  {
    id: "business",
    name: "Business",
    priceMonthly: 199,
    tagline: "Für mehrere Büros und volle Automatisierung.",
    limits: { offices: 3, workers: 30, mailboxes: 10, templates: 15 },
    pricingRules: "advanced",
    askOffice: "full",
    features: [
      "3 Büros",
      "30 KI-Mitarbeiter",
      "10 Mailbox-Konfigurationen",
      "15 PDF/Offerten-Vorlagen",
      "Volles Ask Office",
      "Höhere Limits",
    ],
  },
];

export interface AddOn {
  id: string;
  name: string;
  /** Recurring monthly price in CHF, if this is a subscription add-on. */
  priceMonthly?: number;
  /** One-time price in CHF, if this is a one-off purchase. */
  priceOneTime?: number;
  /** German description. */
  description: string;
}

export const ADD_ONS: AddOn[] = [
  {
    id: "extra_worker",
    name: "Zusätzlicher KI-Mitarbeiter",
    priceMonthly: 5,
    description: "Erweitern Sie Ihr Team um einen weiteren digitalen Mitarbeiter.",
  },
  {
    id: "extra_mailbox",
    name: "Zusätzliche Mailbox",
    priceMonthly: 5,
    description: "Eine weitere Mailbox-Konfiguration für Ihr Büro.",
  },
  {
    id: "extra_template",
    name: "Zusätzliche PDF-Vorlage",
    priceMonthly: 5,
    description: "Eine weitere Offerten- bzw. PDF-Vorlage.",
  },
  {
    id: "extra_office",
    name: "Zusätzliches Büro",
    priceMonthly: 19,
    description: "Ein weiteres digitales Büro mit eigener Einrichtung.",
  },
  {
    id: "extra_tasks",
    name: "1’000 zusätzliche KI-Aufgaben",
    priceOneTime: 9,
    description: "Ein Paket mit 1’000 zusätzlichen KI-Aufgaben/Aktionen.",
  },
];

const PLAN_INDEX: Record<PlanId, Plan> = Object.fromEntries(
  PLANS.map((plan) => [plan.id, plan]),
) as Record<PlanId, Plan>;

/** Plans from lowest to highest tier. */
export const PLAN_ORDER: PlanId[] = [
  "free",
  "starter",
  "pro",
  "premium",
  "business",
];

export function planRank(id: PlanId): number {
  return PLAN_ORDER.indexOf(id);
}

/** True when `current` is at least as high a tier as `required`. */
export function planMeets(current: PlanId, required: PlanId): boolean {
  return planRank(current) >= planRank(required);
}

export function getPlan(id: PlanId): Plan {
  return PLAN_INDEX[id];
}

export function isValidPlanId(id: string): id is PlanId {
  return id in PLAN_INDEX;
}

/** Pro and above include Ask Office. */
export function planIncludesAskOffice(id: PlanId): boolean {
  return getPlan(id).askOffice !== "none";
}

/** Formats a CHF amount as "CHF 19" (no decimals for whole amounts). */
export function formatChf(amount: number): string {
  const hasFraction = amount % 1 !== 0;
  return `${CURRENCY} ${hasFraction ? amount.toFixed(2) : amount.toString()}`;
}

/** Formats a recurring price like "CHF 19 / Monat" or "Kostenlos". */
export function formatMonthly(amount: number): string {
  if (amount === 0) return "Kostenlos";
  return `${formatChf(amount)} / Monat`;
}

/** Formats an amount with an arbitrary currency code, e.g. "CHF 890" or "EUR 50". */
export function formatMoney(amount: number, currency = "CHF"): string {
  const hasFraction = amount % 1 !== 0;
  const value = hasFraction ? amount.toFixed(2) : amount.toString();
  return `${currency} ${value}`;
}
