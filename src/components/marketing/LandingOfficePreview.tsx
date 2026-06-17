import { cn } from "@/lib/cn";
import {
  ACCENT_CLASSES,
  type Department,
  departmentsByRow,
} from "@/lib/departments";
import { workersByDepartment } from "@/lib/workers";
import { Icon } from "@/components/ui/Icon";

/** A static, decorative preview of the Office View for the landing page. */
export function LandingOfficePreview() {
  const ceo = departmentsByRow(0)[0];
  const row1 = departmentsByRow(1);
  const row2 = departmentsByRow(2);

  return (
    <div className="office-grid rounded-card border border-line p-3 shadow-lift sm:p-4">
      <div className="mb-3 flex items-center justify-between px-1">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-surface px-2.5 py-1 text-xs font-medium text-ink-600 shadow-sm">
          <span className="h-1.5 w-1.5 rounded-full bg-mint-500 status-live" />
          Live-Modus
        </span>
        <span className="inline-flex items-center gap-1.5 rounded-full bg-surface px-2.5 py-1 text-xs font-medium text-ink-500 shadow-sm">
          <Icon name="edit" size={13} /> Edit-Modus
        </span>
      </div>

      <ZoneTile department={ceo} wide />

      <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-4">
        {row1.map((d) => (
          <ZoneTile key={d.id} department={d} />
        ))}
      </div>
      <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-4">
        {row2.map((d) => (
          <ZoneTile key={d.id} department={d} />
        ))}
      </div>
    </div>
  );
}

function ZoneTile({
  department,
  wide = false,
}: {
  department: Department;
  wide?: boolean;
}) {
  const accent = ACCENT_CLASSES[department.accent];
  // For the preview: free / starter zones look active, the rest are locked.
  const unlocked =
    department.minPlan === "free" || department.minPlan === "starter";
  const worker = workersByDepartment(department.id)[0];

  return (
    <div
      className={cn(
        "rounded-2xl border bg-surface/95 p-3 shadow-sm",
        unlocked ? accent.border : "border-dashed border-ink-200",
      )}
    >
      <div className="flex items-center justify-between">
        <span className="text-lg" aria-hidden>
          {department.glyph}
        </span>
        {unlocked ? (
          <span
            className={cn("h-2 w-2 rounded-full", accent.dot, "status-live")}
          />
        ) : (
          <Icon name="lock" size={14} className="text-ink-300" />
        )}
      </div>
      <p className="mt-2 text-xs font-semibold leading-tight text-ink-800">
        {department.nameDe}
      </p>
      {wide ? (
        <p className="mt-0.5 text-[11px] text-ink-400">{department.tagline}</p>
      ) : null}

      {unlocked && worker ? (
        <div className="mt-2 flex items-center gap-1.5">
          <span className="grid h-6 w-6 place-items-center rounded-full bg-ink-100 text-sm">
            {worker.avatar}
          </span>
          <span className="text-[11px] text-ink-500">{worker.labelDe}</span>
        </div>
      ) : (
        <p className="mt-2 text-[11px] text-ink-300">
          {unlocked ? "Bereit" : "Im höheren Paket"}
        </p>
      )}
    </div>
  );
}
