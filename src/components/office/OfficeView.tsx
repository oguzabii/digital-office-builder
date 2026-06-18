"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import { cn } from "@/lib/cn";
import { useOfficeState } from "@/components/providers/OfficeStateProvider";
import { Icon } from "@/components/ui/Icon";
import { Badge } from "@/components/ui/Badge";
import {
  ACCENT_CLASSES,
  DEPARTMENTS,
  type Department,
  departmentsByRow,
  getDepartment,
} from "@/lib/departments";
import {
  ITEM_TYPES,
  PLACEABLE_ITEMS,
  type PlacedItem,
  clampPct,
  createDefaultLayout,
  makeItem,
} from "@/lib/office-layout";
import { getPlan, planMeets } from "@/lib/pricing";
import {
  availableWorkers,
  workersInDepartment,
} from "@/lib/office-state";
import { WORKER_STATUS, effectiveWorkerStatus } from "@/lib/workers";

interface Rect {
  left: number;
  top: number;
  width: number;
  height: number;
}

function zoneRect(d: Department): Rect {
  if (d.row === 0) return { left: 6, top: 6, width: 88, height: 16 };
  const idx = departmentsByRow(d.row).findIndex((x) => x.id === d.id);
  const left = 6 + idx * 22.5;
  const top = d.row === 1 ? 26 : 60;
  return { left, top, width: 20.5, height: 30 };
}

/** Ring colour around a worker avatar, by status. */
const STATUS_RING: Record<string, string> = {
  aktiv: "ring-mint-500",
  bereit: "ring-brand-300",
  wartet: "ring-amber-400",
  freigabe: "ring-rose-400",
  gesperrt: "ring-ink-300",
};

export function OfficeView() {
  const {
    ready,
    state,
    update,
    mode,
    setMode,
    selectedDepartmentId,
    setSelectedDepartmentId,
  } = useOfficeState();

  const canvasRef = useRef<HTMLDivElement>(null);
  const [drag, setDrag] = useState<{ id: string; x: number; y: number } | null>(
    null,
  );

  const plan = getPlan(state.planId);
  const isEdit = mode === "edit";
  const selectedDept = selectedDepartmentId
    ? getDepartment(selectedDepartmentId)
    : null;

  function addItem(type: PlacedItem["type"]) {
    update((p) => ({ ...p, layout: [...p.layout, makeItem(type, 50, 50)] }));
  }
  function removeItem(id: string) {
    update((p) => ({ ...p, layout: p.layout.filter((i) => i.id !== id) }));
  }
  function resetLayout() {
    update((p) => ({ ...p, layout: createDefaultLayout() }));
  }

  function onItemPointerDown(e: React.PointerEvent, item: PlacedItem) {
    if (!isEdit) return;
    e.stopPropagation();
    e.preventDefault();
    (e.currentTarget as Element).setPointerCapture?.(e.pointerId);
    setDrag({ id: item.id, x: item.x, y: item.y });
  }
  function onItemPointerMove(e: React.PointerEvent, id: string) {
    if (!drag || drag.id !== id || !canvasRef.current) return;
    const r = canvasRef.current.getBoundingClientRect();
    setDrag({
      id,
      x: clampPct(((e.clientX - r.left) / r.width) * 100),
      y: clampPct(((e.clientY - r.top) / r.height) * 100),
    });
  }
  function onItemPointerUp(id: string) {
    if (!drag || drag.id !== id) return;
    const pos = drag;
    update((p) => ({
      ...p,
      layout: p.layout.map((i) =>
        i.id === id ? { ...i, x: pos.x, y: pos.y } : i,
      ),
    }));
    setDrag(null);
  }

  if (!ready) {
    return (
      <div className="rounded-card border border-line bg-surface p-16 text-center text-sm text-ink-400">
        Büro wird geladen…
      </div>
    );
  }

  return (
    <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_320px]">
      {/* Canvas column */}
      <div>
        {/* Mode toolbar */}
        <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
          <div className="inline-flex rounded-full border border-line bg-surface p-1">
            <button
              type="button"
              onClick={() => setMode("live")}
              className={cn(
                "inline-flex items-center gap-1.5 rounded-full px-4 py-1.5 text-sm font-medium transition-colors",
                !isEdit ? "bg-ink-900 text-white" : "text-ink-500",
              )}
            >
              <Icon name="live" size={16} /> Live-Modus
            </button>
            <button
              type="button"
              onClick={() => setMode("edit")}
              className={cn(
                "inline-flex items-center gap-1.5 rounded-full px-4 py-1.5 text-sm font-medium transition-colors",
                isEdit ? "bg-ink-900 text-white" : "text-ink-500",
              )}
            >
              <Icon name="edit" size={16} /> Edit-Modus
            </button>
          </div>

          {isEdit && (
            <button
              type="button"
              onClick={resetLayout}
              className="inline-flex items-center gap-1.5 rounded-full border border-line bg-surface px-3 py-1.5 text-sm text-ink-600 hover:bg-ink-50"
            >
              <Icon name="bolt" size={15} /> Layout zurücksetzen
            </button>
          )}
        </div>

        {/* Edit palette */}
        {isEdit && (
          <div className="mb-3 flex flex-wrap gap-2 rounded-2xl border border-line bg-surface p-3">
            {PLACEABLE_ITEMS.map((type) => {
              const meta = ITEM_TYPES[type];
              const locked = meta.minPlan
                ? !planMeets(state.planId, meta.minPlan)
                : false;
              return (
                <button
                  key={type}
                  type="button"
                  disabled={locked}
                  onClick={() => addItem(type)}
                  className={cn(
                    "inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-medium",
                    locked
                      ? "cursor-not-allowed border-line text-ink-300"
                      : "border-line text-ink-600 hover:border-brand-300 hover:text-brand-700",
                  )}
                  title={
                    locked
                      ? `Ab ${getPlan(meta.minPlan!).name}-Paket`
                      : `${meta.labelDe} hinzufügen`
                  }
                >
                  <Icon name={locked ? "lock" : "plus"} size={13} />
                  {meta.labelDe}
                </button>
              );
            })}
          </div>
        )}

        {/* The office floor */}
        <div className="overflow-x-auto rounded-card border border-line bg-surface p-2 shadow-soft">
          <div
            ref={canvasRef}
            className="office-floor relative aspect-[16/10] min-w-[820px] overflow-hidden rounded-xl"
            onClick={() => setSelectedDepartmentId(null)}
          >
            {/* Department zones */}
            {DEPARTMENTS.map((d) => {
              const rect = zoneRect(d);
              const accent = ACCENT_CLASSES[d.accent];
              const unlocked = planMeets(state.planId, d.minPlan);
              const deptWorkers = workersInDepartment(state, d.id);
              const isSelected = selectedDepartmentId === d.id;
              const wide = d.row === 0;
              return (
                <div
                  key={d.id}
                  onClick={(e) => {
                    e.stopPropagation();
                    setSelectedDepartmentId(d.id);
                  }}
                  style={{
                    left: `${rect.left}%`,
                    top: `${rect.top}%`,
                    width: `${rect.width}%`,
                    height: `${rect.height}%`,
                  }}
                  className={cn(
                    "absolute flex flex-col rounded-2xl p-2.5 transition-all",
                    unlocked
                      ? "office-room"
                      : "border-2 border-dashed border-ink-300/60 bg-white/40",
                    isSelected && "ring-2 ring-brand-300",
                    isEdit && unlocked && "cursor-pointer hover:-translate-y-0.5",
                  )}
                >
                  {unlocked && (
                    <span
                      className={cn(
                        "absolute -top-[3px] left-4 h-1.5 w-10 rounded-b-md",
                        accent.dot,
                      )}
                    />
                  )}
                  <div className="flex items-center justify-between gap-1">
                    <span className="flex items-center gap-1.5">
                      <span className="text-base leading-none" aria-hidden>
                        {d.glyph}
                      </span>
                      <span className="text-xs font-semibold leading-tight text-ink-800">
                        {d.nameDe}
                      </span>
                    </span>
                    {unlocked ? (
                      <span
                        className={cn(
                          "h-2 w-2 shrink-0 rounded-full",
                          deptWorkers.length > 0 ? accent.dot : "bg-ink-200",
                          deptWorkers.length > 0 && !isEdit && "status-live",
                        )}
                      />
                    ) : (
                      <Icon
                        name="lock"
                        size={13}
                        className="shrink-0 text-ink-300"
                      />
                    )}
                  </div>

                  {!unlocked ? (
                    <div className="mt-1 flex flex-1 flex-col items-start justify-center">
                      <p className="text-[11px] text-ink-400">
                        Ab {getPlan(d.minPlan).name}-Paket
                      </p>
                    </div>
                  ) : (
                    <>
                      <div
                        className={cn(
                          "mt-1.5 flex flex-wrap gap-1",
                          wide && "gap-1.5",
                        )}
                      >
                        {deptWorkers.slice(0, wide ? 10 : 4).map((w) => {
                          const status = effectiveWorkerStatus(
                            w,
                            state.planId,
                            true,
                          );
                          return (
                            <span
                              key={w.id}
                              title={`${w.labelDe} · ${WORKER_STATUS[status].label}`}
                              className="flex flex-col items-center"
                            >
                              <span
                                className={cn(
                                  "relative z-10 grid h-7 w-7 place-items-center rounded-full bg-white text-sm shadow-sm ring-2",
                                  STATUS_RING[status],
                                  !isEdit && status === "aktiv" && "status-live",
                                )}
                              >
                                {w.avatar}
                              </span>
                              <span className="office-desk -mt-1.5 h-3 w-9 rounded-[3px]" />
                            </span>
                          );
                        })}
                        {deptWorkers.length > (wide ? 10 : 4) && (
                          <span className="self-center text-[11px] font-medium text-ink-400">
                            +{deptWorkers.length - (wide ? 10 : 4)}
                          </span>
                        )}
                        {deptWorkers.length === 0 && (
                          <span className="text-[11px] text-ink-300">
                            {isEdit ? "Mitarbeiter zuweisen" : "Bereit"}
                          </span>
                        )}
                      </div>

                      <div className="mt-auto flex items-center justify-between pt-1.5">
                        <span className="text-[11px] text-ink-400">
                          {deptWorkers.length} Mitarbeiter
                        </span>
                        {!isEdit && deptWorkers.length > 0 && (
                          <span className="text-[11px] font-medium text-mint-500">
                            Aktiv
                          </span>
                        )}
                      </div>
                    </>
                  )}
                </div>
              );
            })}

            {/* Furniture / decor items */}
            {state.layout.map((item) => {
              const meta = ITEM_TYPES[item.type];
              const pos = drag && drag.id === item.id ? drag : item;
              return (
                <div
                  key={item.id}
                  onPointerDown={(e) => onItemPointerDown(e, item)}
                  onPointerMove={(e) => onItemPointerMove(e, item.id)}
                  onPointerUp={() => onItemPointerUp(item.id)}
                  onClick={(e) => e.stopPropagation()}
                  style={{
                    left: `${pos.x}%`,
                    top: `${pos.y}%`,
                    width: meta.w,
                    height: meta.h,
                    background: meta.fill,
                    borderRadius: meta.radius,
                  }}
                  className={cn(
                    "group absolute -translate-x-1/2 -translate-y-1/2 select-none",
                    meta.fill !== "transparent" &&
                      "shadow-[0_2px_6px_rgba(22,22,30,0.12)] ring-1 ring-black/5",
                    isEdit ? "cursor-grab active:cursor-grabbing" : "cursor-default",
                  )}
                  title={meta.labelDe}
                >
                  {meta.glyph && (
                    <span className="grid h-full w-full place-items-center text-xl leading-none">
                      {meta.glyph}
                    </span>
                  )}
                  {isEdit && (
                    <button
                      type="button"
                      onPointerDown={(e) => e.stopPropagation()}
                      onClick={(e) => {
                        e.stopPropagation();
                        removeItem(item.id);
                      }}
                      className="absolute -right-2 -top-2 hidden h-5 w-5 place-items-center rounded-full bg-rose-500 text-white group-hover:grid"
                      aria-label={`${meta.labelDe} entfernen`}
                    >
                      <Icon name="x" size={11} />
                    </button>
                  )}
                </div>
              );
            })}

            {/* Mode chip */}
            <div className="pointer-events-none absolute left-3 top-3">
              <Badge
                tone={isEdit ? "neutral" : "live"}
                dot
                pulse={!isEdit}
                className="shadow-sm"
              >
                {isEdit ? "Edit-Modus" : "Live-Modus"}
              </Badge>
            </div>
          </div>
        </div>

        <p className="mt-2 text-xs text-ink-400">
          {isEdit
            ? "Tipp: Möbel aus der Leiste hinzufügen, ziehen zum Verschieben, × zum Entfernen. Klicken Sie eine Abteilung an, um Mitarbeiter zuzuweisen."
            : "Live-Modus zeigt den aktuellen Status Ihrer Abteilungen und Mitarbeiter."}
        </p>
      </div>

      {/* Side panel */}
      {OfficeSidePanel({ isEdit, selectedDept, planId: state.planId })}
    </div>
  );

  function OfficeSidePanel({
    isEdit,
    selectedDept,
    planId,
  }: {
    isEdit: boolean;
    selectedDept: Department | null;
    planId: typeof state.planId;
  }) {
    if (selectedDept) {
      return DepartmentPanel({
        dept: selectedDept,
        isEdit,
        onClose: () => setSelectedDepartmentId(null),
      });
    }

    const totalWorkers = state.selectedWorkerIds.length;
    const activeDepts = DEPARTMENTS.filter(
      (d) => planMeets(planId, d.minPlan) && workersInDepartment(state, d.id).length > 0,
    ).length;
    const lockedDepts = DEPARTMENTS.filter((d) => !planMeets(planId, d.minPlan));

    return (
      <aside className="space-y-4">
        <div className="rounded-card border border-line bg-surface p-5 shadow-soft">
          <h2 className="font-semibold text-ink-900">
            {isEdit ? "Büro einrichten" : "Büro-Status"}
          </h2>
          <p className="mt-1 text-sm text-ink-500">
            {isEdit
              ? "Klicken Sie eine Abteilung an, um Mitarbeiter zuzuweisen, oder fügen Sie Möbel hinzu."
              : "Überblick über Ihr digitales Büro."}
          </p>
          <dl className="mt-4 space-y-2.5 text-sm">
            <Row label="KI-Mitarbeiter" value={`${totalWorkers} / ${plan.limits.workers}`} />
            <Row label="Aktive Abteilungen" value={`${activeDepts}`} />
            <Row label="Paket" value={plan.name} />
          </dl>
        </div>

        {lockedDepts.length > 0 && (
          <div className="rounded-card border border-line bg-surface p-5 shadow-soft">
            <h3 className="text-sm font-semibold text-ink-900">
              Gesperrte Abteilungen
            </h3>
            <ul className="mt-3 space-y-2">
              {lockedDepts.map((d) => (
                <li
                  key={d.id}
                  className="flex items-center justify-between gap-2 text-sm"
                >
                  <span className="flex items-center gap-2 text-ink-600">
                    <span aria-hidden>{d.glyph}</span>
                    {d.nameDe}
                  </span>
                  <span className="text-xs text-ink-400">
                    {getPlan(d.minPlan).name}
                  </span>
                </li>
              ))}
            </ul>
            <Link
              href="/pricing"
              className="mt-3 inline-flex items-center gap-1.5 text-sm font-medium text-brand-600 hover:text-brand-700"
            >
              Abteilungen freischalten <Icon name="chevron-right" size={15} />
            </Link>
          </div>
        )}
      </aside>
    );
  }

  function DepartmentPanel({
    dept,
    isEdit,
    onClose,
  }: {
    dept: Department;
    isEdit: boolean;
    onClose: () => void;
  }) {
    const accent = ACCENT_CLASSES[dept.accent];
    const unlocked = planMeets(state.planId, dept.minPlan);
    const here = workersInDepartment(state, dept.id);
    const limit = plan.limits.workers;
    const atLimit = state.selectedWorkerIds.length >= limit;

    // Workers on this plan that aren't placed yet — candidates to add here.
    const candidates = availableWorkers(state).filter(
      (w) => !state.selectedWorkerIds.includes(w.id),
    );

    function assignHere(workerId: string) {
      update((p) => {
        if (p.selectedWorkerIds.includes(workerId)) {
          return {
            ...p,
            workerAssignments: { ...p.workerAssignments, [workerId]: dept.id },
          };
        }
        if (p.selectedWorkerIds.length >= getPlan(p.planId).limits.workers) {
          return p;
        }
        return {
          ...p,
          selectedWorkerIds: [...p.selectedWorkerIds, workerId],
          workerAssignments: { ...p.workerAssignments, [workerId]: dept.id },
        };
      });
    }
    function removeFromOffice(workerId: string) {
      update((p) => {
        const rest = { ...p.workerAssignments };
        delete rest[workerId];
        return {
          ...p,
          selectedWorkerIds: p.selectedWorkerIds.filter((x) => x !== workerId),
          workerAssignments: rest,
        };
      });
    }

    return (
      <aside className="space-y-4">
        <div className="rounded-card border border-line bg-surface p-5 shadow-soft">
          <div className="flex items-start justify-between">
            <div className="flex items-center gap-2">
              <span
                className={cn(
                  "grid h-10 w-10 place-items-center rounded-xl text-xl",
                  accent.softBg,
                )}
              >
                {dept.glyph}
              </span>
              <div>
                <h2 className="font-semibold text-ink-900">{dept.nameDe}</h2>
                <p className="text-xs text-ink-400">{dept.name}</p>
              </div>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="grid h-8 w-8 place-items-center rounded-lg text-ink-400 hover:bg-ink-100"
              aria-label="Schließen"
            >
              <Icon name="x" size={16} />
            </button>
          </div>
          <p className="mt-3 text-sm text-ink-500">{dept.tagline}</p>

          {!unlocked && (
            <div className="mt-4 rounded-xl border border-line bg-ink-50 p-3 text-sm text-ink-600">
              Diese Abteilung ist ab dem{" "}
              <span className="font-medium text-ink-900">
                {getPlan(dept.minPlan).name}
              </span>
              -Paket verfügbar.
              <Link
                href="/pricing"
                className="mt-2 block font-medium text-brand-600 hover:text-brand-700"
              >
                Paket ändern →
              </Link>
            </div>
          )}
        </div>

        {unlocked && (
          <div className="rounded-card border border-line bg-surface p-5 shadow-soft">
            <h3 className="text-sm font-semibold text-ink-900">
              Mitarbeiter hier ({here.length})
            </h3>
            {here.length === 0 ? (
              <p className="mt-2 text-sm text-ink-400">
                Noch keine Mitarbeiter in dieser Abteilung.
              </p>
            ) : (
              <ul className="mt-3 space-y-2">
                {here.map((w) => {
                  const status = effectiveWorkerStatus(w, state.planId, true);
                  return (
                    <li
                      key={w.id}
                      className="flex items-center gap-2.5 rounded-xl border border-line px-3 py-2"
                    >
                      <span className="grid h-8 w-8 place-items-center rounded-lg bg-ink-100 text-base">
                        {w.avatar}
                      </span>
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-medium text-ink-800">
                          {w.labelDe}
                        </p>
                        <Badge tone={WORKER_STATUS[status].tone} dot>
                          {WORKER_STATUS[status].label}
                        </Badge>
                      </div>
                      {isEdit && (
                        <button
                          type="button"
                          onClick={() => removeFromOffice(w.id)}
                          className="grid h-7 w-7 place-items-center rounded-lg text-ink-400 hover:bg-rose-500/10 hover:text-rose-500"
                          aria-label="Entfernen"
                        >
                          <Icon name="trash" size={15} />
                        </button>
                      )}
                    </li>
                  );
                })}
              </ul>
            )}

            {isEdit && (
              <div className="mt-4">
                <h3 className="text-sm font-semibold text-ink-900">
                  Mitarbeiter hinzufügen
                </h3>
                {atLimit && (
                  <p className="mt-1 text-xs text-amber-500">
                    Paket-Limit erreicht ({limit}).
                  </p>
                )}
                <div className="mt-2 flex flex-wrap gap-2">
                  {candidates.slice(0, 8).map((w) => (
                    <button
                      key={w.id}
                      type="button"
                      disabled={atLimit}
                      onClick={() => assignHere(w.id)}
                      className={cn(
                        "inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs",
                        atLimit
                          ? "cursor-not-allowed border-line text-ink-300"
                          : "border-line text-ink-600 hover:border-brand-300 hover:text-brand-700",
                      )}
                    >
                      <span>{w.avatar}</span>
                      {w.labelDe}
                    </button>
                  ))}
                  {candidates.length === 0 && (
                    <p className="text-xs text-ink-400">
                      Alle verfügbaren Mitarbeiter sind bereits platziert.
                    </p>
                  )}
                </div>
              </div>
            )}
          </div>
        )}
      </aside>
    );
  }
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between">
      <dt className="text-ink-500">{label}</dt>
      <dd className="font-medium text-ink-900">{value}</dd>
    </div>
  );
}
