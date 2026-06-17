/**
 * Department / room model for the visual Office View.
 *
 * The office is laid out as a top control room plus two rows of department
 * zones. Each department has a bilingual name, an accent colour token and the
 * minimum plan that unlocks it (used to show locked / upgrade states).
 */

import type { PlanId } from "./pricing";

export type DepartmentId =
  | "ceo"
  | "sales"
  | "customer-success"
  | "product-growth"
  | "finance"
  | "security"
  | "data"
  | "partnerships"
  | "strategy";

/** Accent token — maps to a colour family defined in globals.css. */
export type Accent =
  | "brand"
  | "mint"
  | "amber"
  | "rose"
  | "sky"
  | "grape"
  | "lime"
  | "ink";

export interface Department {
  id: DepartmentId;
  /** English name. */
  name: string;
  /** German name shown in the UI. */
  nameDe: string;
  /** Short German description of what happens in this zone. */
  tagline: string;
  accent: Accent;
  /** Emoji glyph used as the zone marker. */
  glyph: string;
  /** 0 = top control room, 1 = first row, 2 = second row. */
  row: 0 | 1 | 2;
  /** Minimum plan that unlocks this department. */
  minPlan: PlanId;
}

export const DEPARTMENTS: Department[] = [
  {
    id: "ceo",
    name: "CEO Control Panel",
    nameDe: "Büro-Leitung",
    tagline: "Überblick und Steuerung über das ganze Büro.",
    accent: "brand",
    glyph: "🏛️",
    row: 0,
    minPlan: "free",
  },
  {
    id: "sales",
    name: "Sales",
    nameDe: "Verkauf",
    tagline: "Anfragen, Angebote und Abschlüsse.",
    accent: "mint",
    glyph: "💼",
    row: 1,
    minPlan: "free",
  },
  {
    id: "customer-success",
    name: "Customer Success",
    nameDe: "Kundenbetreuung",
    tagline: "Antworten, Nachfassen und zufriedene Kunden.",
    accent: "sky",
    glyph: "💬",
    row: 1,
    minPlan: "starter",
  },
  {
    id: "product-growth",
    name: "Product & Growth",
    nameDe: "Produkt & Wachstum",
    tagline: "Ideen, Inhalte und Wachstum vorantreiben.",
    accent: "grape",
    glyph: "🚀",
    row: 1,
    minPlan: "pro",
  },
  {
    id: "finance",
    name: "Finance & Control",
    nameDe: "Finanzen & Kontrolle",
    tagline: "Rechnungen, Zahlen und Kontrolle.",
    accent: "amber",
    glyph: "📊",
    row: 1,
    minPlan: "starter",
  },
  {
    id: "security",
    name: "Security & Infrastructure",
    nameDe: "Sicherheit & Infrastruktur",
    tagline: "Schutz, Zugänge und stabile Abläufe.",
    accent: "ink",
    glyph: "🛡️",
    row: 2,
    minPlan: "premium",
  },
  {
    id: "data",
    name: "Data Intelligence",
    nameDe: "Daten & Analyse",
    tagline: "Auswertungen, Berichte und Einblicke.",
    accent: "rose",
    glyph: "📈",
    row: 2,
    minPlan: "pro",
  },
  {
    id: "partnerships",
    name: "Partnerships",
    nameDe: "Partner & Ökosystem",
    tagline: "Partner, Kooperationen und Netzwerk.",
    accent: "lime",
    glyph: "🤝",
    row: 2,
    minPlan: "premium",
  },
  {
    id: "strategy",
    name: "Strategy & Expansion",
    nameDe: "Strategie & Expansion",
    tagline: "Planung, Märkte und nächste Schritte.",
    accent: "brand",
    glyph: "🧭",
    row: 2,
    minPlan: "business",
  },
];

const DEPARTMENT_INDEX: Record<DepartmentId, Department> = Object.fromEntries(
  DEPARTMENTS.map((d) => [d.id, d]),
) as Record<DepartmentId, Department>;

export function getDepartment(id: DepartmentId): Department {
  return DEPARTMENT_INDEX[id];
}

export function departmentsByRow(row: 0 | 1 | 2): Department[] {
  return DEPARTMENTS.filter((d) => d.row === row);
}

/** Tailwind-ready class fragments per accent, so cards stay consistent. */
export interface AccentClasses {
  text: string;
  bg: string;
  softBg: string;
  border: string;
  ring: string;
  dot: string;
}

export const ACCENT_CLASSES: Record<Accent, AccentClasses> = {
  brand: {
    text: "text-brand-600",
    bg: "bg-brand-500",
    softBg: "bg-brand-50",
    border: "border-brand-200",
    ring: "ring-brand-200",
    dot: "bg-brand-500",
  },
  mint: {
    text: "text-mint-500",
    bg: "bg-mint-500",
    softBg: "bg-mint-500/10",
    border: "border-mint-500/30",
    ring: "ring-mint-500/30",
    dot: "bg-mint-500",
  },
  amber: {
    text: "text-amber-500",
    bg: "bg-amber-500",
    softBg: "bg-amber-500/10",
    border: "border-amber-500/30",
    ring: "ring-amber-500/30",
    dot: "bg-amber-500",
  },
  rose: {
    text: "text-rose-500",
    bg: "bg-rose-500",
    softBg: "bg-rose-500/10",
    border: "border-rose-500/30",
    ring: "ring-rose-500/30",
    dot: "bg-rose-500",
  },
  sky: {
    text: "text-sky-500",
    bg: "bg-sky-500",
    softBg: "bg-sky-500/10",
    border: "border-sky-500/30",
    ring: "ring-sky-500/30",
    dot: "bg-sky-500",
  },
  grape: {
    text: "text-grape-500",
    bg: "bg-grape-500",
    softBg: "bg-grape-500/10",
    border: "border-grape-500/30",
    ring: "ring-grape-500/30",
    dot: "bg-grape-500",
  },
  lime: {
    text: "text-lime-500",
    bg: "bg-lime-500",
    softBg: "bg-lime-500/10",
    border: "border-lime-500/30",
    ring: "ring-lime-500/30",
    dot: "bg-lime-500",
  },
  ink: {
    text: "text-ink-600",
    bg: "bg-ink-700",
    softBg: "bg-ink-100",
    border: "border-ink-300",
    ring: "ring-ink-300",
    dot: "bg-ink-500",
  },
};
