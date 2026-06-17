"use client";

import { useState } from "react";
import Link from "next/link";
import { useOfficeState } from "@/components/providers/OfficeStateProvider";
import { PageHeader } from "@/components/app-shell/PageHeader";
import { Card } from "@/components/ui/Card";
import { Badge, type BadgeTone } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Icon, type IconName } from "@/components/ui/Icon";
import { getPlan, planIncludesAskOffice } from "@/lib/pricing";
import {
  selectedWorkers,
  setupProgress,
  setupSteps,
} from "@/lib/office-state";
import {
  WORKER_STATUS,
  effectiveWorkerStatus,
} from "@/lib/workers";
import { getDepartment } from "@/lib/departments";

const ACTIVITY_TIMES = ["08:05", "08:40", "09:15", "10:02", "11:20", "13:30"];

export default function DashboardPage() {
  const { ready, state } = useOfficeState();
  const [approved, setApproved] = useState<string[]>([]);

  const plan = getPlan(state.planId);
  const workers = selectedWorkers(state);
  const steps = setupSteps(state);
  const progress = setupProgress(state);
  const gaps = steps.filter((s) => !s.done);
  const hasAskOffice = planIncludesAskOffice(state.planId);
  const firstName = state.account?.name?.split(" ")[0];

  const tasks = workers
    .map((w) => ({
      worker: w,
      task: w.sampleTasks[0],
      status: effectiveWorkerStatus(w, state.planId, true),
    }))
    .filter((t) => t.status !== "gesperrt");

  const approvalQueue = workers
    .filter((w) => effectiveWorkerStatus(w, state.planId, true) === "freigabe")
    .filter((w) => !approved.includes(w.id));

  const activity = workers
    .filter((w) => effectiveWorkerStatus(w, state.planId, true) === "aktiv")
    .slice(0, ACTIVITY_TIMES.length)
    .map((w, i) => ({ worker: w, time: ACTIVITY_TIMES[i] }));

  if (!ready) {
    return (
      <div className="mx-auto max-w-6xl px-5 py-16 text-sm text-ink-400">
        Dashboard wird geladen…
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl px-5 py-8 sm:px-6">
      <PageHeader
        title={firstName ? `Willkommen zurück, ${firstName}` : "Dashboard"}
        description={`${state.company.name.trim() || "Ihr digitales Büro"} · ${plan.name}-Paket`}
      >
        <Button href="/office" variant="outline">
          <Icon name="office" size={18} /> Office View
        </Button>
        {gaps.length > 0 && (
          <Button href="/onboarding">Einrichtung fortsetzen</Button>
        )}
      </PageHeader>

      {/* Setup progress */}
      <Card className="mt-6 p-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="font-semibold text-ink-900">Einrichtung Ihres Büros</h2>
            <p className="mt-1 text-sm text-ink-500">
              {gaps.length === 0
                ? "Alles erledigt — Ihr Büro ist vollständig eingerichtet."
                : `Noch ${gaps.length} Schritt(e) offen.`}
            </p>
          </div>
          <div className="flex items-center gap-3">
            <div className="h-2 w-40 overflow-hidden rounded-full bg-ink-100">
              <div
                className="h-full rounded-full bg-brand-600 transition-all"
                style={{ width: `${progress}%` }}
              />
            </div>
            <span className="text-sm font-semibold text-ink-900">{progress}%</span>
          </div>
        </div>
        <div className="mt-5 grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
          {steps.map((step) => (
            <div
              key={step.key}
              className="flex items-center gap-2.5 rounded-xl border border-line px-3 py-2.5"
            >
              <span
                className={
                  step.done
                    ? "grid h-5 w-5 place-items-center rounded-full bg-mint-500 text-white"
                    : "grid h-5 w-5 place-items-center rounded-full border border-ink-300 text-ink-300"
                }
              >
                <Icon name="check" size={12} />
              </span>
              <span
                className={
                  step.done
                    ? "text-sm text-ink-700"
                    : "text-sm text-ink-500"
                }
              >
                {step.label}
              </span>
            </div>
          ))}
        </div>
      </Card>

      {/* Stats */}
      <div className="mt-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
        <Stat
          icon="workers"
          label="KI-Mitarbeiter"
          value={`${workers.length} / ${plan.limits.workers}`}
          tone="brand"
        />
        <Stat
          icon="mailbox"
          label="Mailbox"
          value={state.mailbox.configured ? "Vorgemerkt" : "Offen"}
          tone={state.mailbox.configured ? "live" : "neutral"}
        />
        <Stat
          icon="offers"
          label="Offerten-Vorlage"
          value={state.offerTemplate.configured ? "Bereit" : "Offen"}
          tone={state.offerTemplate.configured ? "live" : "neutral"}
        />
        <Stat
          icon="pricing"
          label="Preisregeln"
          value={state.pricingRules.configured ? "Aktiv" : "Offen"}
          tone={state.pricingRules.configured ? "live" : "neutral"}
        />
      </div>

      <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Left: tasks + approvals */}
        <div className="space-y-6 lg:col-span-2">
          <Card className="p-6">
            <div className="flex items-center justify-between">
              <h2 className="font-semibold text-ink-900">Offene Aufgaben</h2>
              <Badge tone="neutral">{tasks.length}</Badge>
            </div>
            {tasks.length === 0 ? (
              <EmptyRow text="Noch keine Aufgaben — fügen Sie KI-Mitarbeiter hinzu." />
            ) : (
              <ul className="mt-4 space-y-2">
                {tasks.map(({ worker, task, status }) => (
                  <li
                    key={worker.id}
                    className="flex items-center gap-3 rounded-xl border border-line px-3 py-2.5"
                  >
                    <span className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-ink-100 text-lg">
                      {worker.avatar}
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-medium text-ink-800">
                        {task}
                      </p>
                      <p className="text-xs text-ink-400">{worker.labelDe}</p>
                    </div>
                    <Badge tone={WORKER_STATUS[status].tone as BadgeTone} dot>
                      {WORKER_STATUS[status].label}
                    </Badge>
                  </li>
                ))}
              </ul>
            )}
          </Card>

          <Card className="p-6">
            <div className="flex items-center justify-between">
              <h2 className="font-semibold text-ink-900">Freigabe-Warteschlange</h2>
              <Badge tone={approvalQueue.length > 0 ? "approve" : "neutral"}>
                {approvalQueue.length}
              </Badge>
            </div>
            {approvalQueue.length === 0 ? (
              <EmptyRow text="Nichts wartet auf Freigabe. 👍" />
            ) : (
              <ul className="mt-4 space-y-2">
                {approvalQueue.map((worker) => (
                  <li
                    key={worker.id}
                    className="flex items-center gap-3 rounded-xl border border-amber-500/30 bg-amber-500/5 px-3 py-2.5"
                  >
                    <span className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-ink-100 text-lg">
                      {worker.avatar}
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-medium text-ink-800">
                        {worker.sampleTasks[1] ?? worker.sampleTasks[0]}
                      </p>
                      <p className="text-xs text-ink-400">
                        {worker.labelDe} · braucht Ihre Freigabe
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setApproved((a) => [...a, worker.id])}
                      className="inline-flex h-8 items-center gap-1 rounded-full bg-mint-500 px-3 text-xs font-medium text-white hover:opacity-90"
                    >
                      <Icon name="check" size={14} /> Freigeben
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </Card>
        </div>

        {/* Right: activity + ask office */}
        <div className="space-y-6">
          <Card className="p-6">
            <h2 className="font-semibold text-ink-900">Heute im Büro</h2>
            {activity.length === 0 ? (
              <EmptyRow text="Noch keine Aktivität. Aktivieren Sie Ihr Büro." />
            ) : (
              <ul className="mt-4 space-y-3">
                {activity.map(({ worker, time }) => {
                  const dept = getDepartment(worker.department);
                  return (
                    <li key={worker.id} className="flex gap-3">
                      <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-ink-100 text-base">
                        {worker.avatar}
                      </span>
                      <div className="min-w-0">
                        <p className="text-sm text-ink-700">
                          <span className="font-medium">{worker.labelDe}</span>{" "}
                          · {worker.sampleTasks[0]}
                        </p>
                        <p className="text-xs text-ink-400">
                          {dept.nameDe} · {time}
                        </p>
                      </div>
                    </li>
                  );
                })}
              </ul>
            )}
          </Card>

          {hasAskOffice ? (
            <Card className="bg-linear-to-br from-brand-600 to-brand-800 p-6 text-white">
              <Icon name="sparkles" size={22} filled />
              <h2 className="mt-3 font-semibold">Ask Office</h2>
              <p className="mt-1 text-sm text-brand-100">
                Fragen Sie Ihr Büro, was als Nächstes zu tun ist — auf Deutsch,
                Türkisch oder Englisch.
              </p>
              <p className="mt-3 text-xs text-brand-200">
                Öffnen Sie Ask Office unten rechts.
              </p>
            </Card>
          ) : (
            <Card className="p-6">
              <Icon name="sparkles" size={22} className="text-brand-500" />
              <h2 className="mt-3 font-semibold text-ink-900">Ask Office</h2>
              <p className="mt-1 text-sm text-ink-500">
                Der Büro-Assistent ist ab dem Pro-Paket verfügbar.
              </p>
              <Link
                href="/pricing"
                className="mt-3 inline-flex items-center gap-1.5 text-sm font-medium text-brand-600 hover:text-brand-700"
              >
                Pakete ansehen <Icon name="chevron-right" size={16} />
              </Link>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}

function Stat({
  icon,
  label,
  value,
  tone,
}: {
  icon: IconName;
  label: string;
  value: string;
  tone: BadgeTone;
}) {
  return (
    <Card className="p-5">
      <span className="grid h-10 w-10 place-items-center rounded-xl bg-ink-100 text-ink-600">
        <Icon name={icon} size={20} />
      </span>
      <p className="mt-3 text-xs text-ink-400">{label}</p>
      <div className="mt-1 flex items-center gap-2">
        <span className="text-lg font-semibold text-ink-900">{value}</span>
        <span className={`h-1.5 w-1.5 rounded-full ${tone === "live" ? "bg-mint-500" : tone === "brand" ? "bg-brand-500" : "bg-ink-300"}`} />
      </div>
    </Card>
  );
}

function EmptyRow({ text }: { text: string }) {
  return (
    <p className="mt-4 rounded-xl border border-dashed border-line px-3 py-4 text-center text-sm text-ink-400">
      {text}
    </p>
  );
}
