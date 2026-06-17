/**
 * Central client-side state for a user's digital office.
 *
 * v0.1 has no backend, so this persists to localStorage. The shape is kept
 * deliberately flat and serialisable so it can later be mirrored to Supabase
 * without rewriting the UI. This module is pure (no React) — the React glue
 * lives in components/providers/OfficeStateProvider.tsx.
 */

import type { DepartmentId } from "./departments";
import { type PlacedItem, createDefaultLayout } from "./office-layout";
import { type PlanId } from "./pricing";
import {
  WORKERS,
  type Worker,
  getWorker,
  isWorkerAvailable,
} from "./workers";

export const STORAGE_KEY = "dob:office-state:v1";
export const STATE_VERSION = 1;

export type OfficeMode = "live" | "edit";

export interface AccountInfo {
  name: string;
  email: string;
  companyName: string;
}

export interface CompanyInfo {
  name: string;
  officeType: string;
}

export interface MailboxConfig {
  configured: boolean;
  address: string;
  provider: string;
}

export interface OfferTemplateConfig {
  configured: boolean;
  name: string;
}

export interface PricingRulesConfig {
  configured: boolean;
  basePrice: number;
  hourlyRate: number;
  rushSurcharge: number;
}

export interface OfficeState {
  version: number;
  account: AccountInfo | null;
  planId: PlanId;
  company: CompanyInfo;
  selectedWorkerIds: string[];
  /** Overrides for which department a worker sits in (defaults to worker.department). */
  workerAssignments: Record<string, DepartmentId>;
  mailbox: MailboxConfig;
  offerTemplate: OfferTemplateConfig;
  pricingRules: PricingRulesConfig;
  layout: PlacedItem[];
  onboardingStep: number;
  onboardingCompleted: boolean;
  activated: boolean;
}

export interface OfficeTypeOption {
  id: string;
  labelDe: string;
  glyph: string;
  description: string;
}

export const OFFICE_TYPES: OfficeTypeOption[] = [
  {
    id: "service",
    labelDe: "Dienstleistung & Handwerk",
    glyph: "🧰",
    description: "Reinigung, Handwerk, lokale Services.",
  },
  {
    id: "agency",
    labelDe: "Agentur & Beratung",
    glyph: "💡",
    description: "Beratung, Marketing, Kreativ.",
  },
  {
    id: "trade",
    labelDe: "Handel & Shop",
    glyph: "🛍️",
    description: "Verkauf von Produkten und Waren.",
  },
  {
    id: "health",
    labelDe: "Praxis & Gesundheit",
    glyph: "🩺",
    description: "Praxen, Therapie, Pflege.",
  },
  {
    id: "realestate",
    labelDe: "Immobilien",
    glyph: "🏠",
    description: "Verwaltung und Vermittlung.",
  },
  {
    id: "other",
    labelDe: "Anderes Büro",
    glyph: "🏢",
    description: "Allgemeines Büro.",
  },
];

export function defaultOfficeState(): OfficeState {
  return {
    version: STATE_VERSION,
    account: null,
    planId: "free",
    company: { name: "", officeType: "" },
    // Every office starts with its Office Manager (included on Free).
    selectedWorkerIds: ["office-manager"],
    workerAssignments: {},
    mailbox: { configured: false, address: "", provider: "" },
    offerTemplate: { configured: false, name: "" },
    pricingRules: {
      configured: false,
      basePrice: 0,
      hourlyRate: 0,
      rushSurcharge: 0,
    },
    layout: createDefaultLayout(),
    onboardingStep: 0,
    onboardingCompleted: false,
    activated: false,
  };
}

export function loadOfficeState(): OfficeState {
  if (typeof window === "undefined") return defaultOfficeState();
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return defaultOfficeState();
    const parsed = JSON.parse(raw) as Partial<OfficeState>;
    if (!parsed || parsed.version !== STATE_VERSION) {
      return defaultOfficeState();
    }
    // Merge onto defaults so missing fields are always present.
    return { ...defaultOfficeState(), ...parsed } as OfficeState;
  } catch {
    return defaultOfficeState();
  }
}

export function saveOfficeState(state: OfficeState): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Storage may be full or unavailable — fail silently in v0.1.
  }
}

/* ---------------------------------------------------------------- selectors */

export function getWorkerDepartment(
  state: OfficeState,
  workerId: string,
): DepartmentId | null {
  const worker = getWorker(workerId);
  if (!worker) return null;
  return state.workerAssignments[workerId] ?? worker.department;
}

export function selectedWorkers(state: OfficeState): Worker[] {
  return state.selectedWorkerIds
    .map((id) => getWorker(id))
    .filter((w): w is Worker => Boolean(w));
}

export function workersInDepartment(
  state: OfficeState,
  departmentId: DepartmentId,
): Worker[] {
  return selectedWorkers(state).filter(
    (w) => getWorkerDepartment(state, w.id) === departmentId,
  );
}

/** Workers available on the current plan (for catalog / onboarding). */
export function availableWorkers(state: OfficeState): Worker[] {
  return WORKERS.filter((w) => isWorkerAvailable(w, state.planId));
}

export interface SetupStep {
  key: string;
  label: string;
  done: boolean;
}

export function setupSteps(state: OfficeState): SetupStep[] {
  return [
    {
      key: "office-type",
      label: "Bürotyp gewählt",
      done: state.company.officeType !== "",
    },
    {
      key: "company",
      label: "Firmendaten erfasst",
      done: state.company.name.trim() !== "",
    },
    {
      key: "workers",
      label: "KI-Mitarbeiter ausgewählt",
      done: state.selectedWorkerIds.length > 0,
    },
    {
      key: "mailbox",
      label: "Mailbox konfiguriert",
      done: state.mailbox.configured,
    },
    {
      key: "offer",
      label: "Offerten-Vorlage vorbereitet",
      done: state.offerTemplate.configured,
    },
    {
      key: "pricing",
      label: "Preisregeln festgelegt",
      done: state.pricingRules.configured,
    },
    {
      key: "activate",
      label: "Büro aktiviert",
      done: state.activated,
    },
  ];
}

export function setupProgress(state: OfficeState): number {
  const steps = setupSteps(state);
  const done = steps.filter((s) => s.done).length;
  return Math.round((done / steps.length) * 100);
}

/** Open setup items, used by the dashboard and Ask Office. */
export function setupGaps(state: OfficeState): SetupStep[] {
  return setupSteps(state).filter((s) => !s.done);
}
