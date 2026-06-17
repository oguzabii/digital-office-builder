/**
 * Digital worker catalog for Digital Office Builder.
 *
 * Workers appear in onboarding, the dashboard, the office view and on desks.
 * The `baseStatus` is the lively default used in demos; the effective status
 * shown in Live Mode is computed from the plan and the user's selection
 * (see `effectiveWorkerStatus`).
 */

import type { DepartmentId } from "./departments";
import { type PlanId, planMeets } from "./pricing";

export type WorkerStatus =
  | "aktiv"
  | "bereit"
  | "wartet"
  | "freigabe"
  | "gesperrt";

export interface WorkerStatusMeta {
  label: string;
  /** Visual tone used for badges / dots. */
  tone: "live" | "ready" | "wait" | "approve" | "locked";
}

export const WORKER_STATUS: Record<WorkerStatus, WorkerStatusMeta> = {
  aktiv: { label: "Aktiv", tone: "live" },
  bereit: { label: "Bereit", tone: "ready" },
  wartet: { label: "Wartet", tone: "wait" },
  freigabe: { label: "Freigabe nötig", tone: "approve" },
  gesperrt: { label: "Gesperrt", tone: "locked" },
};

export interface Worker {
  id: string;
  /** English name. */
  name: string;
  /** German label shown in the UI. */
  labelDe: string;
  department: DepartmentId;
  /** Minimum plan required to use this worker. */
  minPlan: PlanId;
  /** Emoji avatar. */
  avatar: string;
  /** Short German description. */
  description: string;
  /** Default status used for demo / Live Mode. */
  baseStatus: WorkerStatus;
  /** Example German tasks this worker handles. */
  sampleTasks: string[];
}

export const WORKERS: Worker[] = [
  {
    id: "office-manager",
    name: "Digital Office Manager",
    labelDe: "Büro-Manager",
    department: "ceo",
    minPlan: "free",
    avatar: "🧑‍💼",
    description: "Behält den Überblick und koordiniert das digitale Büro.",
    baseStatus: "aktiv",
    sampleTasks: [
      "Tagesüberblick erstellen",
      "Offene Aufgaben verteilen",
      "Status der Abteilungen prüfen",
    ],
  },
  {
    id: "secretary",
    name: "Digital Secretary",
    labelDe: "Sekretariat",
    department: "customer-success",
    minPlan: "starter",
    avatar: "👩‍💼",
    description: "Nimmt Nachrichten auf, sortiert die Mailbox und antwortet.",
    baseStatus: "aktiv",
    sampleTasks: [
      "Neue E-Mails sichten",
      "Anfragen kategorisieren",
      "Standardantworten vorbereiten",
    ],
  },
  {
    id: "sales-worker",
    name: "Digital Sales Worker",
    labelDe: "Verkaufs-Mitarbeiter",
    department: "sales",
    minPlan: "starter",
    avatar: "👨‍💼",
    description: "Bearbeitet Anfragen und begleitet Interessenten zum Abschluss.",
    baseStatus: "aktiv",
    sampleTasks: [
      "Neue Anfrage qualifizieren",
      "Passendes Angebot vorschlagen",
      "Nächsten Schritt empfehlen",
    ],
  },
  {
    id: "offer-assistant",
    name: "Digital Offer Assistant",
    labelDe: "Offerten-Assistent",
    department: "sales",
    minPlan: "starter",
    avatar: "🧑‍💻",
    description: "Erstellt Offerten aus Ihren Vorlagen und Preisregeln.",
    baseStatus: "bereit",
    sampleTasks: [
      "Offerte aus Vorlage erzeugen",
      "Preisregeln anwenden",
      "PDF zur Freigabe vorbereiten",
    ],
  },
  {
    id: "finance-assistant",
    name: "Digital Finance Assistant",
    labelDe: "Finanz-Assistent",
    department: "finance",
    minPlan: "starter",
    avatar: "👩‍💻",
    description: "Hält Zahlen, Rechnungen und offene Posten im Blick.",
    baseStatus: "wartet",
    sampleTasks: [
      "Offene Rechnungen prüfen",
      "Zahlungseingänge abgleichen",
      "Monatsübersicht vorbereiten",
    ],
  },
  {
    id: "followup-worker",
    name: "Digital Follow-up Worker",
    labelDe: "Nachfass-Mitarbeiter",
    department: "customer-success",
    minPlan: "pro",
    avatar: "👨‍💻",
    description: "Fasst automatisch nach und hält Kontakte warm.",
    baseStatus: "freigabe",
    sampleTasks: [
      "Erinnerung an offene Angebote",
      "Freundliches Nachfassen entwerfen",
      "Antworten nachverfolgen",
    ],
  },
  {
    id: "calendar-worker",
    name: "Digital Calendar Worker",
    labelDe: "Kalender-Mitarbeiter",
    department: "customer-success",
    minPlan: "pro",
    avatar: "🗓️",
    description: "Plant Termine und schlägt freie Zeitfenster vor.",
    baseStatus: "bereit",
    sampleTasks: [
      "Terminvorschläge erstellen",
      "Bestätigungen versenden",
      "Konflikte erkennen",
    ],
  },
  {
    id: "operations-assistant",
    name: "Digital Operations Assistant",
    labelDe: "Operations-Assistent",
    department: "product-growth",
    minPlan: "pro",
    avatar: "🧑‍🔧",
    description: "Hält wiederkehrende Abläufe am Laufen.",
    baseStatus: "bereit",
    sampleTasks: [
      "Routineaufgaben prüfen",
      "Checklisten abarbeiten",
      "Engpässe melden",
    ],
  },
  {
    id: "data-analyst",
    name: "Digital Data Analyst",
    labelDe: "Daten-Analyst",
    department: "data",
    minPlan: "pro",
    avatar: "🧑‍🔬",
    description: "Wertet Zahlen aus und erstellt verständliche Berichte.",
    baseStatus: "wartet",
    sampleTasks: [
      "Wochenbericht erstellen",
      "Auffälligkeiten markieren",
      "Kennzahlen aktualisieren",
    ],
  },
  {
    id: "strategy-assistant",
    name: "Digital Strategy Assistant",
    labelDe: "Strategie-Assistent",
    department: "strategy",
    minPlan: "business",
    avatar: "🧭",
    description: "Unterstützt bei Planung, Märkten und nächsten Schritten.",
    baseStatus: "bereit",
    sampleTasks: [
      "Optionen gegenüberstellen",
      "Nächste Schritte vorschlagen",
      "Chancen sichtbar machen",
    ],
  },
];

const WORKER_INDEX: Record<string, Worker> = Object.fromEntries(
  WORKERS.map((w) => [w.id, w]),
);

export function getWorker(id: string): Worker | undefined {
  return WORKER_INDEX[id];
}

export function workersByDepartment(departmentId: DepartmentId): Worker[] {
  return WORKERS.filter((w) => w.department === departmentId);
}

/** Whether the given plan is high enough to use this worker. */
export function isWorkerAvailable(worker: Worker, plan: PlanId): boolean {
  return planMeets(plan, worker.minPlan);
}

/**
 * Computes the status shown in Live Mode:
 *  - locked if the plan is too low,
 *  - "bereit" if available but not yet added to the office,
 *  - otherwise the worker's lively base status.
 */
export function effectiveWorkerStatus(
  worker: Worker,
  plan: PlanId,
  isSelected: boolean,
): WorkerStatus {
  if (!isWorkerAvailable(worker, plan)) return "gesperrt";
  if (!isSelected) return "bereit";
  return worker.baseStatus;
}
