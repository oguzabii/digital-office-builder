import Link from "next/link";
import { Logo } from "@/components/ui/Logo";
import { Button } from "@/components/ui/Button";

const NAV = [
  { label: "Funktionen", href: "/#solution" },
  { label: "So funktioniert's", href: "/#how" },
  { label: "Office View", href: "/#office" },
  { label: "Preise", href: "/pricing" },
  { label: "FAQ", href: "/#faq" },
];

export function MarketingHeader() {
  return (
    <header className="sticky top-0 z-40 border-b border-line/70 bg-canvas/80 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-5">
        <Logo />
        <nav className="hidden items-center gap-7 md:flex">
          {NAV.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="text-sm text-ink-600 transition-colors hover:text-ink-900"
            >
              {item.label}
            </Link>
          ))}
        </nav>
        <div className="flex items-center gap-2">
          <Button href="/login" variant="ghost" size="sm">
            Einloggen
          </Button>
          <Button href="/signup" size="sm">
            Kostenlos starten
          </Button>
        </div>
      </div>
    </header>
  );
}
