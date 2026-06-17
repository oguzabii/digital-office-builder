import Link from "next/link";
import { cn } from "@/lib/cn";
import { Icon } from "./Icon";

export function Logo({
  href = "/",
  compact = false,
  className,
}: {
  href?: string;
  compact?: boolean;
  className?: string;
}) {
  return (
    <Link
      href={href}
      className={cn("inline-flex items-center gap-2.5", className)}
    >
      <span className="grid h-9 w-9 place-items-center rounded-xl bg-linear-to-br from-brand-500 to-brand-700 text-white shadow-sm">
        <Icon name="building" size={20} strokeWidth={1.8} />
      </span>
      {!compact && (
        <span className="text-[15px] font-semibold tracking-tight text-ink-900">
          Digital Office{" "}
          <span className="text-brand-600">Builder</span>
        </span>
      )}
    </Link>
  );
}
