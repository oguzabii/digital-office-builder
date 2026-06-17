"use client";

import Link from "next/link";
import { useOfficeState } from "@/components/providers/OfficeStateProvider";
import { PageHeader } from "@/components/app-shell/PageHeader";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Icon } from "@/components/ui/Icon";
import { cn } from "@/lib/cn";
import { getPlan } from "@/lib/pricing";
import {
  WORKERS,
  WORKER_STATUS,
  effectiveWorkerStatus,
  isWorkerAvailable,
} from "@/lib/workers";
import { getDepartment } from "@/lib/departments";

export default function WorkersPage() {
  const { ready, state, update } = useOfficeState();
  const plan = getPlan(state.planId);
  const limit = plan.limits.workers;
  const count = state.selectedWorkerIds.length;
  const atLimit = count >= limit;

  function toggle(workerId: string) {
    update((p) => {
      const has = p.selectedWorkerIds.includes(workerId);
      if (has) {
        const rest = { ...p.workerAssignments };
        delete rest[workerId];
        return {
          ...p,
          selectedWorkerIds: p.selectedWorkerIds.filter((x) => x !== workerId),
          workerAssignments: rest,
        };
      }
      if (p.selectedWorkerIds.length >= getPlan(p.planId).limits.workers) {
        return p;
      }
      return { ...p, selectedWorkerIds: [...p.selectedWorkerIds, workerId] };
    });
  }

  if (!ready) {
    return (
      <div className="mx-auto max-w-6xl px-5 py-16 text-sm text-ink-400">
        Mitarbeiter werden geladen…
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl px-5 py-8 sm:px-6">
      <PageHeader
        title="KI-Mitarbeiter"
        description="Stellen Sie Ihr digitales Team zusammen. Verfügbarkeit hängt von Ihrem Paket ab."
      >
        <Badge tone={atLimit ? "wait" : "brand"}>
          {count} / {limit} im Büro
        </Badge>
      </PageHeader>

      <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {WORKERS.map((worker) => {
          const available = isWorkerAvailable(worker, state.planId);
          const selected = state.selectedWorkerIds.includes(worker.id);
          const dept = getDepartment(worker.department);
          const status = effectiveWorkerStatus(worker, state.planId, selected);
          const canAdd = available && (selected || !atLimit);

          return (
            <Card key={worker.id} className="flex flex-col p-5">
              <div className="flex items-start gap-3">
                <span className="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-ink-100 text-2xl">
                  {worker.avatar}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="font-medium text-ink-900">{worker.labelDe}</p>
                  <p className="text-xs text-ink-400">{dept.nameDe}</p>
                </div>
                <Badge tone={WORKER_STATUS[status].tone} dot>
                  {WORKER_STATUS[status].label}
                </Badge>
              </div>
              <p className="mt-3 flex-1 text-sm text-ink-600">
                {worker.description}
              </p>

              <ul className="mt-3 space-y-1">
                {worker.sampleTasks.slice(0, 2).map((task) => (
                  <li
                    key={task}
                    className="flex items-center gap-1.5 text-xs text-ink-500"
                  >
                    <span className="h-1 w-1 rounded-full bg-ink-300" />
                    {task}
                  </li>
                ))}
              </ul>

              <div className="mt-4">
                {available ? (
                  <button
                    type="button"
                    onClick={() => toggle(worker.id)}
                    disabled={!canAdd}
                    className={cn(
                      "inline-flex h-9 w-full items-center justify-center gap-1.5 rounded-full text-sm font-medium transition-colors",
                      selected
                        ? "border border-line text-ink-600 hover:bg-ink-50"
                        : canAdd
                          ? "bg-brand-600 text-white hover:bg-brand-700"
                          : "cursor-not-allowed bg-ink-100 text-ink-400",
                    )}
                  >
                    {selected ? (
                      <>
                        <Icon name="check" size={15} /> Im Büro
                      </>
                    ) : canAdd ? (
                      <>
                        <Icon name="plus" size={15} /> Hinzufügen
                      </>
                    ) : (
                      "Paket-Limit erreicht"
                    )}
                  </button>
                ) : (
                  <Link
                    href="/pricing"
                    className="inline-flex h-9 w-full items-center justify-center gap-1.5 rounded-full border border-line text-sm font-medium text-ink-500 hover:bg-ink-50"
                  >
                    <Icon name="lock" size={14} /> Ab {getPlan(worker.minPlan).name}
                  </Link>
                )}
              </div>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
