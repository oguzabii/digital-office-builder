import { cn } from "@/lib/cn";
import { Icon, type IconName } from "./Icon";

export type NoticeTone = "info" | "warn" | "success";

const TONES: Record<NoticeTone, { wrap: string; icon: string; name: IconName }> = {
  info: {
    wrap: "border-brand-200 bg-brand-50/70",
    icon: "text-brand-600",
    name: "info",
  },
  warn: {
    wrap: "border-amber-500/30 bg-amber-500/10",
    icon: "text-amber-500",
    name: "info",
  },
  success: {
    wrap: "border-mint-500/30 bg-mint-500/10",
    icon: "text-mint-500",
    name: "check",
  },
};

export function Notice({
  tone = "info",
  title,
  className,
  children,
}: {
  tone?: NoticeTone;
  title?: string;
  className?: string;
  children: React.ReactNode;
}) {
  const cfg = TONES[tone];
  return (
    <div
      className={cn("rounded-2xl border p-4 text-sm", cfg.wrap, className)}
    >
      <div className="flex gap-2.5">
        <Icon name={cfg.name} size={18} className={cn("mt-0.5", cfg.icon)} />
        <div className="text-ink-700">
          {title && <p className="font-semibold text-ink-900">{title}</p>}
          <div className={title ? "mt-1" : undefined}>{children}</div>
        </div>
      </div>
    </div>
  );
}
