import { cn } from "@/lib/cn";

export type BadgeTone =
  | "live"
  | "ready"
  | "wait"
  | "approve"
  | "locked"
  | "neutral"
  | "brand";

const TONES: Record<BadgeTone, string> = {
  live: "bg-mint-500/12 text-mint-500",
  ready: "bg-brand-50 text-brand-600",
  wait: "bg-amber-500/12 text-amber-500",
  approve: "bg-rose-500/12 text-rose-500",
  locked: "bg-ink-100 text-ink-500",
  neutral: "bg-ink-100 text-ink-600",
  brand: "bg-brand-50 text-brand-600",
};

const DOT_TONES: Record<BadgeTone, string> = {
  live: "bg-mint-500",
  ready: "bg-brand-500",
  wait: "bg-amber-500",
  approve: "bg-rose-500",
  locked: "bg-ink-400",
  neutral: "bg-ink-400",
  brand: "bg-brand-500",
};

export function Badge({
  tone = "neutral",
  dot = false,
  pulse = false,
  className,
  children,
}: {
  tone?: BadgeTone;
  dot?: boolean;
  pulse?: boolean;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium",
        TONES[tone],
        className,
      )}
    >
      {dot && (
        <span
          className={cn(
            "h-1.5 w-1.5 rounded-full",
            DOT_TONES[tone],
            pulse && "status-live",
          )}
        />
      )}
      {children}
    </span>
  );
}
