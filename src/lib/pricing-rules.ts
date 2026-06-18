/**
 * Services and pricing rules — the heart of the "what do you sell and how is it
 * priced" model added in v0.1.1.
 *
 * A `Service` is something the business sells (e.g. "Umzugsreinigung").
 * A `PricingRule` describes how a price is computed. Rules are either attached
 * to a service (`serviceId`) or global (`serviceId: null`, used for add-ons /
 * surcharges that apply to any offer).
 *
 * Pure module (no React). Persisted via office-state to localStorage; the
 * shapes are kept flat so a database can store them later unchanged.
 */

export type ServiceUnit =
  | "job"
  | "hour"
  | "room"
  | "m2"
  | "item"
  | "package"
  | "percent";

export interface Service {
  id: string;
  name: string;
  category: string;
  unit: ServiceUnit;
  description: string;
  active: boolean;
}

export type RuleType =
  | "fixed_price"
  | "hourly_rate"
  | "room_count"
  | "square_meter"
  | "quantity"
  | "add_on"
  | "percentage_surcharge"
  | "minimum_price"
  | "package_price"
  | "custom_note";

export type RuleUnit = ServiceUnit;

export interface PricingRule {
  id: string;
  /** Service this rule belongs to, or null for a global add-on / surcharge. */
  serviceId: string | null;
  name: string;
  type: RuleType;
  unit: RuleUnit;
  amount: number;
  currency: string;
  minAmount?: number;
  maxAmount?: number;
  condition?: string;
  description?: string;
  active: boolean;
}

export interface RuleTypeMeta {
  type: RuleType;
  label: string;
  /** Default unit for this rule type. */
  unit: RuleUnit;
  /** Which offer input drives the quantity (if any). */
  driver: "hours" | "rooms" | "area" | "quantity" | null;
  /** A base rule contributes to the subtotal directly. */
  isBase: boolean;
  /** A surcharge is added after the base (flat add-on or percentage). */
  isSurcharge: boolean;
  /** Whether this rule may be used as a global add-on. */
  canBeGlobal: boolean;
}

export const RULE_TYPES: RuleTypeMeta[] = [
  { type: "fixed_price", label: "Fixpreis", unit: "job", driver: null, isBase: true, isSurcharge: false, canBeGlobal: false },
  { type: "package_price", label: "Paketpreis", unit: "package", driver: null, isBase: true, isSurcharge: false, canBeGlobal: false },
  { type: "hourly_rate", label: "Stundensatz", unit: "hour", driver: "hours", isBase: true, isSurcharge: false, canBeGlobal: false },
  { type: "room_count", label: "Pro Zimmer", unit: "room", driver: "rooms", isBase: true, isSurcharge: false, canBeGlobal: false },
  { type: "square_meter", label: "Pro m²", unit: "m2", driver: "area", isBase: true, isSurcharge: false, canBeGlobal: false },
  { type: "quantity", label: "Pro Stück", unit: "item", driver: "quantity", isBase: true, isSurcharge: false, canBeGlobal: false },
  { type: "add_on", label: "Zuschlag (fix)", unit: "item", driver: null, isBase: false, isSurcharge: true, canBeGlobal: true },
  { type: "percentage_surcharge", label: "Zuschlag (%)", unit: "percent", driver: null, isBase: false, isSurcharge: true, canBeGlobal: true },
  { type: "minimum_price", label: "Mindestpreis", unit: "job", driver: null, isBase: false, isSurcharge: false, canBeGlobal: false },
  { type: "custom_note", label: "Hinweis / manuell", unit: "job", driver: null, isBase: false, isSurcharge: false, canBeGlobal: true },
];

const RULE_TYPE_INDEX: Record<RuleType, RuleTypeMeta> = Object.fromEntries(
  RULE_TYPES.map((r) => [r.type, r]),
) as Record<RuleType, RuleTypeMeta>;

export function ruleTypeMeta(type: RuleType): RuleTypeMeta {
  return RULE_TYPE_INDEX[type];
}

export const UNIT_LABELS: Record<ServiceUnit, string> = {
  job: "Auftrag",
  hour: "Stunde",
  room: "Zimmer",
  m2: "m²",
  item: "Stück",
  package: "Paket",
  percent: "%",
};

let idCounter = 0;
function uid(prefix: string): string {
  idCounter += 1;
  return `${prefix}-${Date.now().toString(36)}-${idCounter}`;
}

export function makeService(input: Partial<Service> & { name: string }): Service {
  return {
    id: input.id ?? uid("svc"),
    name: input.name,
    category: input.category ?? "",
    unit: input.unit ?? "job",
    description: input.description ?? "",
    active: input.active ?? true,
  };
}

export function makeRule(
  input: Partial<PricingRule> & { name: string; type: RuleType },
): PricingRule {
  const meta = ruleTypeMeta(input.type);
  return {
    id: input.id ?? uid("rule"),
    serviceId: input.serviceId ?? null,
    name: input.name,
    type: input.type,
    unit: input.unit ?? meta.unit,
    amount: input.amount ?? 0,
    currency: input.currency ?? "CHF",
    minAmount: input.minAmount,
    maxAmount: input.maxAmount,
    condition: input.condition,
    description: input.description,
    active: input.active ?? true,
  };
}

/** Rules attached to a specific service. */
export function rulesForService(
  rules: PricingRule[],
  serviceId: string,
): PricingRule[] {
  return rules.filter((r) => r.serviceId === serviceId);
}

/** Global rules (add-ons / surcharges not tied to a single service). */
export function globalAddOns(rules: PricingRule[]): PricingRule[] {
  return rules.filter(
    (r) => r.serviceId === null && ruleTypeMeta(r.type).canBeGlobal && r.type !== "custom_note",
  );
}

/** Services that have at least one active base price rule. */
export function servicesWithPricing(
  services: Service[],
  rules: PricingRule[],
): Service[] {
  return services.filter((s) =>
    rules.some(
      (r) => r.serviceId === s.id && r.active && ruleTypeMeta(r.type).isBase,
    ),
  );
}

/** Services missing a base price rule — used by the dashboard & Ask Office. */
export function servicesMissingPricing(
  services: Service[],
  rules: PricingRule[],
): Service[] {
  const priced = new Set(servicesWithPricing(services, rules).map((s) => s.id));
  return services.filter((s) => s.active && !priced.has(s.id));
}
