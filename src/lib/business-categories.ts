/**
 * Business categories — the "category-first" knowledge base added in v0.1.1.
 *
 * Onboarding starts by asking what kind of business this is, then prefills
 * suggested services, pricing rules and an offer template so the user edits
 * something real instead of inventing it from scratch.
 */

import {
  type PricingRule,
  type RuleType,
  type Service,
  type ServiceUnit,
  makeRule,
  makeService,
} from "./pricing-rules";

interface PresetService {
  name: string;
  unit: ServiceUnit;
  description: string;
}

interface PresetRule {
  /** Index into presetServices, or null for a global add-on. */
  serviceIndex: number | null;
  name: string;
  type: RuleType;
  amount: number;
  unit?: ServiceUnit;
  description?: string;
}

export interface BusinessCategory {
  id: string;
  label: string;
  glyph: string;
  description: string;
  /** Offer template preset id (see offer-templates.ts). */
  templatePreset: string;
  presetServices: PresetService[];
  presetRules: PresetRule[];
}

export const CATEGORIES: BusinessCategory[] = [
  {
    id: "cleaning",
    label: "Reinigungsfirma",
    glyph: "🧽",
    description: "Umzugs-, Unterhalts- und Endreinigung.",
    templatePreset: "cleaning",
    presetServices: [
      { name: "Umzugsreinigung", unit: "job", description: "Endreinigung bei Auszug mit Abnahmegarantie." },
      { name: "Unterhaltsreinigung", unit: "hour", description: "Regelmässige Reinigung nach Stundenaufwand." },
    ],
    presetRules: [
      { serviceIndex: 0, name: "Umzugsreinigung 3–3.5 Zimmer", type: "fixed_price", amount: 890 },
      { serviceIndex: 1, name: "Stundensatz Reinigung", type: "hourly_rate", amount: 45 },
      { serviceIndex: null, name: "Balkon", type: "add_on", amount: 80 },
      { serviceIndex: null, name: "Keller", type: "add_on", amount: 80 },
      { serviceIndex: null, name: "Backofen", type: "add_on", amount: 60 },
      { serviceIndex: null, name: "Express", type: "percentage_surcharge", amount: 15 },
    ],
  },
  {
    id: "moving",
    label: "Umzugsfirma",
    glyph: "📦",
    description: "Umzüge, Transporte und Möbelmontage.",
    templatePreset: "handwerk",
    presetServices: [
      { name: "Umzug", unit: "hour", description: "Umzug nach Stundenaufwand pro Team." },
      { name: "Möbelmontage", unit: "hour", description: "Auf- und Abbau von Möbeln." },
    ],
    presetRules: [
      { serviceIndex: 0, name: "Umzug pro Stunde", type: "hourly_rate", amount: 120 },
      { serviceIndex: 1, name: "Montage pro Stunde", type: "hourly_rate", amount: 90 },
      { serviceIndex: null, name: "Anfahrt", type: "add_on", amount: 90 },
      { serviceIndex: null, name: "Wochenende", type: "percentage_surcharge", amount: 20 },
    ],
  },
  {
    id: "garage",
    label: "Garage / Autoservice",
    glyph: "🔧",
    description: "Service, Reparatur und Diagnose.",
    templatePreset: "garage",
    presetServices: [
      { name: "Diagnose", unit: "job", description: "Fehlerdiagnose am Fahrzeug." },
      { name: "Service-Arbeit", unit: "hour", description: "Arbeitszeit nach Stundenaufwand." },
      { name: "Reifenwechsel", unit: "job", description: "Räder wechseln und einlagern." },
    ],
    presetRules: [
      { serviceIndex: 0, name: "Diagnose-Pauschale", type: "fixed_price", amount: 89 },
      { serviceIndex: 1, name: "Stundensatz Werkstatt", type: "hourly_rate", amount: 120 },
      { serviceIndex: 2, name: "Reifenwechsel-Pauschale", type: "fixed_price", amount: 80 },
      { serviceIndex: null, name: "Ersatzteile (manuell)", type: "custom_note", amount: 0 },
    ],
  },
  {
    id: "handwerk",
    label: "Handwerk / Trades",
    glyph: "🛠️",
    description: "Reparatur, Montage und Installation.",
    templatePreset: "handwerk",
    presetServices: [
      { name: "Reparatur", unit: "hour", description: "Reparaturarbeiten nach Aufwand." },
      { name: "Montage", unit: "hour", description: "Montage und Installation." },
    ],
    presetRules: [
      { serviceIndex: 0, name: "Stundensatz Reparatur", type: "hourly_rate", amount: 95 },
      { serviceIndex: 1, name: "Stundensatz Montage", type: "hourly_rate", amount: 95 },
      { serviceIndex: null, name: "Anfahrt", type: "add_on", amount: 80 },
      { serviceIndex: null, name: "Material (manuell)", type: "custom_note", amount: 0 },
      { serviceIndex: null, name: "Wochenende", type: "percentage_surcharge", amount: 25 },
    ],
  },
  {
    id: "education",
    label: "Bildung / Kurse",
    glyph: "🎓",
    description: "Kurse, Lektionen und Nachhilfe.",
    templatePreset: "education",
    presetServices: [
      { name: "Probelektion", unit: "job", description: "Einmalige Probelektion." },
      { name: "Privatlektion", unit: "hour", description: "Einzelunterricht pro Stunde." },
      { name: "Monatskurs", unit: "package", description: "Kurspaket pro Monat." },
    ],
    presetRules: [
      { serviceIndex: 0, name: "Probelektion", type: "fixed_price", amount: 30 },
      { serviceIndex: 1, name: "Privatlektion pro Stunde", type: "hourly_rate", amount: 80 },
      { serviceIndex: 2, name: "Monatskurs", type: "package_price", amount: 240 },
      { serviceIndex: null, name: "Lehrmaterial", type: "add_on", amount: 20 },
    ],
  },
  {
    id: "consulting",
    label: "Beratung",
    glyph: "💡",
    description: "Beratung nach Stunden oder Paket.",
    templatePreset: "consulting",
    presetServices: [
      { name: "Beratungsstunde", unit: "hour", description: "Beratung nach Zeitaufwand." },
      { name: "Beratungspaket", unit: "package", description: "Festes Beratungspaket." },
    ],
    presetRules: [
      { serviceIndex: 0, name: "Stundensatz Beratung", type: "hourly_rate", amount: 180 },
      { serviceIndex: 1, name: "Paketpreis Beratung", type: "package_price", amount: 1500 },
      { serviceIndex: null, name: "Reisezeit", type: "add_on", amount: 120 },
      { serviceIndex: null, name: "Express", type: "percentage_surcharge", amount: 20 },
    ],
  },
  {
    id: "realestate",
    label: "Immobilien",
    glyph: "🏠",
    description: "Verwaltung, Übergaben und Vermittlung.",
    templatePreset: "custom",
    presetServices: [
      { name: "Wohnungsübergabe", unit: "job", description: "Abnahme und Protokoll." },
      { name: "Verwaltung pro Objekt", unit: "package", description: "Monatliche Verwaltung." },
    ],
    presetRules: [
      { serviceIndex: 0, name: "Wohnungsübergabe", type: "fixed_price", amount: 250 },
      { serviceIndex: 1, name: "Verwaltung pro Monat", type: "package_price", amount: 90 },
      { serviceIndex: null, name: "Inserat", type: "add_on", amount: 120 },
    ],
  },
  {
    id: "custom",
    label: "Eigenes Geschäft",
    glyph: "🏢",
    description: "Frei definierbar — Sie legen Leistungen selbst an.",
    templatePreset: "custom",
    presetServices: [],
    presetRules: [],
  },
];

const CATEGORY_INDEX: Record<string, BusinessCategory> = Object.fromEntries(
  CATEGORIES.map((c) => [c.id, c]),
);

export function getCategory(id: string): BusinessCategory | undefined {
  return CATEGORY_INDEX[id];
}

/** Generates real Service + PricingRule objects (with ids) from a category. */
export function instantiateCategory(category: BusinessCategory): {
  services: Service[];
  rules: PricingRule[];
} {
  const services = category.presetServices.map((ps) =>
    makeService({
      name: ps.name,
      unit: ps.unit,
      description: ps.description,
      category: category.id,
      active: true,
    }),
  );
  const rules = category.presetRules.map((pr) =>
    makeRule({
      name: pr.name,
      type: pr.type,
      amount: pr.amount,
      unit: pr.unit,
      description: pr.description,
      serviceId: pr.serviceIndex !== null ? services[pr.serviceIndex].id : null,
    }),
  );
  return { services, rules };
}
