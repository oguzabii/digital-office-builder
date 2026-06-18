/**
 * Digital worker catalog for Digital Office Builder.
 *
 * v0.1.1: expanded to 30 roles so the Business plan (30 seats) can actually be
 * filled. The `minPlan` tiers are chosen so cumulative availability is
 * 1 / 3 / 7 / 15 / 30 — matching the seat limits in `pricing.ts`.
 *
 * Future work (documented, not built): split "worker type" (role template)
 * from "worker instance" (an actual hired seat), so a customer could hire e.g.
 * three "Digital Sales Worker" instances from one role template. For v0.1.1 we
 * expand the catalog instead, which is the cleaner change for the current code.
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
  name: string;
  labelDe: string;
  department: DepartmentId;
  minPlan: PlanId;
  avatar: string;
  description: string;
  baseStatus: WorkerStatus;
  sampleTasks: string[];
}

export const WORKERS: Worker[] = [
  // --- Free (1) ---
  {
    id: "office-manager",
    name: "Digital Office Manager",
    labelDe: "Büro-Manager",
    department: "ceo",
    minPlan: "free",
    avatar: "🧑‍💼",
    description: "Behält den Überblick und koordiniert das digitale Büro.",
    baseStatus: "aktiv",
    sampleTasks: ["Tagesüberblick erstellen", "Aufgaben verteilen"],
  },

  // --- Starter (+2 = 3) ---
  {
    id: "sales-worker",
    name: "Digital Sales Worker",
    labelDe: "Verkaufs-Mitarbeiter",
    department: "sales",
    minPlan: "starter",
    avatar: "👨‍💼",
    description: "Bearbeitet Anfragen und begleitet Interessenten zum Abschluss.",
    baseStatus: "aktiv",
    sampleTasks: ["Anfrage qualifizieren", "Nächsten Schritt vorschlagen"],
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
    sampleTasks: ["Neue E-Mails sichten", "Anfragen kategorisieren"],
  },

  // --- Pro (+4 = 7) ---
  {
    id: "offer-assistant",
    name: "Digital Offer Assistant",
    labelDe: "Offerten-Assistent",
    department: "sales",
    minPlan: "pro",
    avatar: "🧑‍💻",
    description: "Erstellt Offerten aus Ihren Leistungen und Preisregeln.",
    baseStatus: "bereit",
    sampleTasks: ["Offerte aus Vorlage erzeugen", "Preisregeln anwenden"],
  },
  {
    id: "followup-worker",
    name: "Digital Follow-up Worker",
    labelDe: "Nachfass-Mitarbeiter",
    department: "sales",
    minPlan: "pro",
    avatar: "👨‍💻",
    description: "Fasst automatisch nach und hält Kontakte warm.",
    baseStatus: "freigabe",
    sampleTasks: ["Erinnerung an offene Angebote", "Nachfassen entwerfen"],
  },
  {
    id: "finance-assistant",
    name: "Digital Finance Assistant",
    labelDe: "Finanz-Assistent",
    department: "finance",
    minPlan: "pro",
    avatar: "👩‍💻",
    description: "Hält Zahlen, Rechnungen und offene Posten im Blick.",
    baseStatus: "wartet",
    sampleTasks: ["Offene Rechnungen prüfen", "Monatsübersicht vorbereiten"],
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
    sampleTasks: ["Terminvorschläge erstellen", "Bestätigungen versenden"],
  },

  // --- Premium (+8 = 15) ---
  {
    id: "lead-hunter",
    name: "Digital Lead Hunter",
    labelDe: "Lead-Jäger",
    department: "sales",
    minPlan: "premium",
    avatar: "🔎",
    description: "Findet passende Interessenten und mögliche Anfragen.",
    baseStatus: "bereit",
    sampleTasks: ["Potenzielle Kunden sammeln", "Leads bewerten"],
  },
  {
    id: "outreach-worker",
    name: "Digital Outreach Worker",
    labelDe: "Outreach-Mitarbeiter",
    department: "sales",
    minPlan: "premium",
    avatar: "📣",
    description: "Spricht Interessenten an und eröffnet Gespräche.",
    baseStatus: "wartet",
    sampleTasks: ["Erstkontakt entwerfen", "Antworten nachverfolgen"],
  },
  {
    id: "crm-worker",
    name: "Digital CRM Worker",
    labelDe: "CRM-Mitarbeiter",
    department: "customer-success",
    minPlan: "premium",
    avatar: "🗃️",
    description: "Pflegt Kontakte und hält Kundendaten aktuell.",
    baseStatus: "aktiv",
    sampleTasks: ["Kontakte aktualisieren", "Aktivitäten erfassen"],
  },
  {
    id: "inbox-worker",
    name: "Digital Inbox Worker",
    labelDe: "Posteingang-Mitarbeiter",
    department: "customer-success",
    minPlan: "premium",
    avatar: "📨",
    description: "Sortiert den Posteingang und schlägt Antworten vor.",
    baseStatus: "aktiv",
    sampleTasks: ["Posteingang sortieren", "Standardantworten vorbereiten"],
  },
  {
    id: "pricing-assistant",
    name: "Digital Pricing Assistant",
    labelDe: "Preis-Assistent",
    department: "finance",
    minPlan: "premium",
    avatar: "🏷️",
    description: "Hilft bei Preisregeln und prüft die Kalkulation.",
    baseStatus: "bereit",
    sampleTasks: ["Preisregeln prüfen", "Kalkulation gegenrechnen"],
  },
  {
    id: "data-analyst",
    name: "Digital Data Analyst",
    labelDe: "Daten-Analyst",
    department: "data",
    minPlan: "premium",
    avatar: "🧑‍🔬",
    description: "Wertet Zahlen aus und erstellt verständliche Berichte.",
    baseStatus: "wartet",
    sampleTasks: ["Wochenbericht erstellen", "Auffälligkeiten markieren"],
  },
  {
    id: "operations-assistant",
    name: "Digital Operations Assistant",
    labelDe: "Operations-Assistent",
    department: "product-growth",
    minPlan: "premium",
    avatar: "🧑‍🔧",
    description: "Hält wiederkehrende Abläufe am Laufen.",
    baseStatus: "bereit",
    sampleTasks: ["Routineaufgaben prüfen", "Engpässe melden"],
  },
  {
    id: "strategy-assistant",
    name: "Digital Strategy Assistant",
    labelDe: "Strategie-Assistent",
    department: "strategy",
    minPlan: "premium",
    avatar: "🧭",
    description: "Unterstützt bei Planung, Märkten und nächsten Schritten.",
    baseStatus: "bereit",
    sampleTasks: ["Optionen gegenüberstellen", "Nächste Schritte vorschlagen"],
  },

  // --- Business (+15 = 30) ---
  {
    id: "demo-worker",
    name: "Digital Demo Worker",
    labelDe: "Demo-Mitarbeiter",
    department: "sales",
    minPlan: "business",
    avatar: "🎬",
    description: "Bereitet Produktdemos und Termine dafür vor.",
    baseStatus: "bereit",
    sampleTasks: ["Demo vorbereiten", "Demo-Termin abstimmen"],
  },
  {
    id: "closing-worker",
    name: "Digital Closing Worker",
    labelDe: "Abschluss-Mitarbeiter",
    department: "sales",
    minPlan: "business",
    avatar: "🤝",
    description: "Begleitet Angebote bis zum Abschluss.",
    baseStatus: "wartet",
    sampleTasks: ["Einwände sammeln", "Abschluss vorbereiten"],
  },
  {
    id: "document-worker",
    name: "Digital Document Worker",
    labelDe: "Dokumenten-Mitarbeiter",
    department: "customer-success",
    minPlan: "business",
    avatar: "📑",
    description: "Erstellt und sortiert Dokumente und Unterlagen.",
    baseStatus: "bereit",
    sampleTasks: ["Dokumente ablegen", "Unterlagen zusammenstellen"],
  },
  {
    id: "task-coordinator",
    name: "Digital Task Coordinator",
    labelDe: "Aufgaben-Koordinator",
    department: "customer-success",
    minPlan: "business",
    avatar: "✅",
    description: "Verteilt Aufgaben und behält Fristen im Blick.",
    baseStatus: "aktiv",
    sampleTasks: ["Aufgaben zuteilen", "Fristen überwachen"],
  },
  {
    id: "pdf-template-assistant",
    name: "Digital PDF Template Assistant",
    labelDe: "PDF-Vorlagen-Assistent",
    department: "product-growth",
    minPlan: "business",
    avatar: "🧾",
    description: "Pflegt PDF- und Offerten-Vorlagen.",
    baseStatus: "bereit",
    sampleTasks: ["Vorlage aktualisieren", "Layout prüfen"],
  },
  {
    id: "contract-assistant",
    name: "Digital Contract Assistant",
    labelDe: "Vertrags-Assistent",
    department: "product-growth",
    minPlan: "business",
    avatar: "📝",
    description: "Bereitet Verträge aus Vorlagen vor — zur Freigabe.",
    baseStatus: "freigabe",
    sampleTasks: ["Vertragsentwurf erstellen", "Konditionen einsetzen"],
  },
  {
    id: "quality-worker",
    name: "Digital Quality Worker",
    labelDe: "Qualitäts-Mitarbeiter",
    department: "product-growth",
    minPlan: "business",
    avatar: "🔬",
    description: "Prüft Ergebnisse auf Qualität und Vollständigkeit.",
    baseStatus: "wartet",
    sampleTasks: ["Stichproben prüfen", "Mängel melden"],
  },
  {
    id: "invoice-assistant",
    name: "Digital Invoice Assistant",
    labelDe: "Rechnungs-Assistent",
    department: "finance",
    minPlan: "business",
    avatar: "🧮",
    description: "Bereitet Rechnungen aus Offerten vor.",
    baseStatus: "bereit",
    sampleTasks: ["Rechnung entwerfen", "Positionen prüfen"],
  },
  {
    id: "payment-reminder-worker",
    name: "Digital Payment Reminder Worker",
    labelDe: "Zahlungserinnerung",
    department: "finance",
    minPlan: "business",
    avatar: "⏰",
    description: "Erinnert freundlich an offene Zahlungen — zur Freigabe.",
    baseStatus: "freigabe",
    sampleTasks: ["Offene Posten finden", "Erinnerung entwerfen"],
  },
  {
    id: "revenue-reporter",
    name: "Digital Revenue Reporter",
    labelDe: "Umsatz-Reporter",
    department: "finance",
    minPlan: "business",
    avatar: "📊",
    description: "Fasst Umsätze und Kennzahlen zusammen.",
    baseStatus: "wartet",
    sampleTasks: ["Umsatzbericht erstellen", "Trends markieren"],
  },
  {
    id: "kpi-reporter",
    name: "Digital KPI Reporter",
    labelDe: "KPI-Reporter",
    department: "data",
    minPlan: "business",
    avatar: "📈",
    description: "Verfolgt wichtige Kennzahlen und meldet Veränderungen.",
    baseStatus: "bereit",
    sampleTasks: ["KPIs aktualisieren", "Abweichungen melden"],
  },
  {
    id: "market-research-worker",
    name: "Digital Market Research Worker",
    labelDe: "Marktforschung",
    department: "strategy",
    minPlan: "business",
    avatar: "🔭",
    description: "Sammelt Markt- und Wettbewerbsinformationen.",
    baseStatus: "bereit",
    sampleTasks: ["Markt beobachten", "Wettbewerb vergleichen"],
  },
  {
    id: "partner-manager",
    name: "Digital Partner Manager",
    labelDe: "Partner-Manager",
    department: "partnerships",
    minPlan: "business",
    avatar: "🫱",
    description: "Pflegt Partner und mögliche Kooperationen.",
    baseStatus: "bereit",
    sampleTasks: ["Partner kontaktieren", "Kooperationen vormerken"],
  },
  {
    id: "system-monitor",
    name: "Digital System Monitor",
    labelDe: "System-Monitor",
    department: "security",
    minPlan: "business",
    avatar: "🛡️",
    description: "Überwacht Abläufe und meldet Auffälligkeiten.",
    baseStatus: "aktiv",
    sampleTasks: ["Status überwachen", "Auffälligkeiten melden"],
  },
  {
    id: "approval-controller",
    name: "Digital Approval Controller",
    labelDe: "Freigabe-Kontrolle",
    department: "security",
    minPlan: "business",
    avatar: "🧷",
    description: "Stellt sicher, dass wichtige Schritte freigegeben werden.",
    baseStatus: "freigabe",
    sampleTasks: ["Freigaben sammeln", "Vier-Augen-Prinzip prüfen"],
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

export function isWorkerAvailable(worker: Worker, plan: PlanId): boolean {
  return planMeets(plan, worker.minPlan);
}

/** How many workers the given plan can choose from. */
export function availableWorkerCount(plan: PlanId): number {
  return WORKERS.filter((w) => planMeets(plan, w.minPlan)).length;
}

export function effectiveWorkerStatus(
  worker: Worker,
  plan: PlanId,
  isSelected: boolean,
): WorkerStatus {
  if (!isWorkerAvailable(worker, plan)) return "gesperrt";
  if (!isSelected) return "bereit";
  return worker.baseStatus;
}
