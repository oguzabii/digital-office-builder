import Link from "next/link";
import { Logo } from "@/components/ui/Logo";

export function MarketingFooter() {
  return (
    <footer className="border-t border-line bg-surface">
      <div className="mx-auto max-w-6xl px-5 py-12">
        <div className="flex flex-col gap-8 md:flex-row md:items-start md:justify-between">
          <div className="max-w-xs">
            <Logo />
            <p className="mt-3 text-sm text-ink-500">
              Bauen Sie Ihr digitales Büro mit KI-Mitarbeitern und lassen Sie
              tägliche Büroarbeit digital erledigen.
            </p>
          </div>
          <div className="grid grid-cols-2 gap-10 sm:grid-cols-3">
            <FooterCol
              title="Produkt"
              links={[
                { label: "Funktionen", href: "/#solution" },
                { label: "Office View", href: "/#office" },
                { label: "Preise", href: "/pricing" },
              ]}
            />
            <FooterCol
              title="Start"
              links={[
                { label: "Kostenlos starten", href: "/signup" },
                { label: "Einloggen", href: "/login" },
                { label: "Dashboard", href: "/dashboard" },
              ]}
            />
            <FooterCol
              title="Mehr"
              links={[
                { label: "FAQ", href: "/#faq" },
                { label: "Office bauen", href: "/office" },
              ]}
            />
          </div>
        </div>
        <div className="mt-10 flex flex-col gap-2 border-t border-line pt-6 text-xs text-ink-400 sm:flex-row sm:items-center sm:justify-between">
          <p>© {2026} Digital Office Builder. Alle Rechte vorbehalten.</p>
          <p>
            v0.1 · Foundation-Modus — Auth, Zahlung und E-Mail sind noch nicht
            live verbunden.
          </p>
        </div>
      </div>
    </footer>
  );
}

function FooterCol({
  title,
  links,
}: {
  title: string;
  links: { label: string; href: string }[];
}) {
  return (
    <div>
      <h4 className="text-xs font-semibold uppercase tracking-wide text-ink-400">
        {title}
      </h4>
      <ul className="mt-3 space-y-2">
        {links.map((link) => (
          <li key={link.href}>
            <Link
              href={link.href}
              className="text-sm text-ink-600 transition-colors hover:text-ink-900"
            >
              {link.label}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
