/**
 * Central client-side state for a user's digital office.
 *
 * v0.1.1 reworks the business model: the company now has a category + basics,
 * a list of services, an array of pricing rules (full rule engine), an offer
 * template (preset-based) and a list of offer drafts. State persists to
 * localStorage; shapes stay flat/serializable for a future Supabase backend.
 */

import type { DepartmentId } from "./departments";
import { type PlacedItem, createDefaultLayout } from "./office-layout";
import {
  type OfferTemplate,
  emptyTemplate,
} from "./offer-templates";
import type { OfferDraft } from "./offers";
import type { PricingRule, Service } from "./pricing-rules";
import { servicesWithPricing } from "./pricing-rules";
import {
  WORKERS,
  type Worker,
  getWorker,
  isWorkerAvailable,
} from "./workers";

export const STORAGE_KEY = "dob:office-state:v2";
export const STATE_VERSION = 2;

export type OfficeMode = "live" | "edit";

export interface AccountInfo {
  name: string;
  email: string;
  companyName: string;
}

export interface CompanyInfo {
  name: string;
  /** Business category id (see business-categories.ts). */
  category: string;
  region: string;
  language: string;
  currency: string;
}

export interface MailboxConfig {
  configured: boolean;
  address: string;
  provider: string;
}

export interface OfficeState {
  version: number;
  account: AccountInfo | null;
  planId: import("./pricing").PlanId;
  company: CompanyInfo;
  services: Service[];
  pricingRules: PricingRule[];
  offerTemplate: OfferTemplate;
  offers: OfferDraft[];
  selectedWorkerIds: string[];
  workerAssignments: Record<string, DepartmentId>;
  mailbox: MailboxConfig;
  layout: PlacedItem[];
  onboardingStep: number;
  onboardingCompleted: boolean;
  activated: boolean;
}

export function defaultOfficeState(): OfficeState {
  return {
    version: STATE_VERSION,
    account: null,
    planId: "free",
    company: {
      name: "",
      category: "",
      region: "",
      language: "de",
      currency: "CHF",
    },
    services: [],
    pricingRules: [],
    offerTemplate: emptyTemplate(),
    offers: [],
    selectedWorkerIds: ["office-manager"],
    workerAssignments: {},
    mailbox: { configured: false, address: "", provider: "" },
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

export function availableWorkers(state: OfficeState): Worker[] {
  return WORKERS.filter((w) => isWorkerAvailable(w, state.planId));
}

export function activeServices(state: OfficeState): Service[] {
  return state.services.filter((s) => s.active);
}

export interface SetupStep {
  key: string;
  label: string;
  done: boolean;
  href: string;
}

export function setupSteps(state: OfficeState): SetupStep[] {
  return [
    {
      key: "category",
      label: "Geschäftstyp gewählt",
      done: state.company.category !== "",
      href: "/onboarding",
    },
    {
      key: "company",
      label: "Firmendaten erfasst",
      done: state.company.name.trim() !== "",
      href: "/onboarding",
    },
    {
      key: "services",
      label: "Leistungen definiert",
      done: state.services.length > 0,
      href: "/onboarding",
    },
    {
      key: "pricing",
      label: "Preisregeln festgelegt",
      done: state.pricingRules.length > 0,
      href: "/pricing-rules",
    },
    {
      key: "template",
      label: "Offerten-Vorlage bereit",
      done: state.offerTemplate.configured,
      href: "/offers",
    },
    {
      key: "workers",
      label: "KI-Mitarbeiter ausgewählt",
      done: state.selectedWorkerIds.length > 0,
      href: "/workers",
    },
    {
      key: "activate",
      label: "Büro aktiviert",
      done: state.activated,
      href: "/onboarding",
    },
  ];
}

export function setupProgress(state: OfficeState): number {
  const steps = setupSteps(state);
  const done = steps.filter((s) => s.done).length;
  return Math.round((done / steps.length) * 100);
}

export function setupGaps(state: OfficeState): SetupStep[] {
  return setupSteps(state).filter((s) => !s.done);
}

/** Next recommended action for the dashboard (first open setup step). */
export function nextAction(state: OfficeState): SetupStep | null {
  return setupGaps(state)[0] ?? null;
}

/** Services that still need a base price rule. */
export function pricedServiceCount(state: OfficeState): number {
  return servicesWithPricing(state.services, state.pricingRules).length;
}
