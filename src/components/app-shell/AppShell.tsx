"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/cn";
import { getPlan } from "@/lib/pricing";
import { useOfficeState } from "@/components/providers/OfficeStateProvider";
import { Logo } from "@/components/ui/Logo";
import { Icon } from "@/components/ui/Icon";
import { Badge } from "@/components/ui/Badge";
import { AskOffice } from "@/components/ask-office/AskOffice";
import { NAV_ITEMS } from "./nav";

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { state } = useOfficeState();
  const [mobileOpen, setMobileOpen] = useState(false);

  const plan = getPlan(state.planId);
  const officeName = state.company.name.trim() || "Mein Büro";

  function isActive(href: string) {
    return pathname === href || pathname.startsWith(`${href}/`);
  }

  return (
    <div className="min-h-screen bg-canvas lg:grid lg:grid-cols-[260px_1fr]">
      {/* Sidebar — desktop */}
      <aside className="sticky top-0 hidden h-screen flex-col border-r border-line bg-surface lg:flex">
        <div className="flex h-16 items-center px-5">
          <Logo href="/dashboard" />
        </div>
        <nav className="flex-1 space-y-1 px-3 py-2">
          {NAV_ITEMS.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors",
                isActive(item.href)
                  ? "bg-brand-50 text-brand-700"
                  : "text-ink-600 hover:bg-ink-50 hover:text-ink-900",
              )}
            >
              <Icon name={item.icon} size={19} />
              {item.label}
            </Link>
          ))}
        </nav>
        <div className="border-t border-line p-3">
          <div className="rounded-xl bg-ink-50 p-3">
            <p className="text-xs text-ink-500">Aktuelles Paket</p>
            <div className="mt-1 flex items-center justify-between">
              <span className="font-semibold text-ink-900">{plan.name}</span>
              <Link
                href="/pricing"
                className="text-xs font-medium text-brand-600 hover:text-brand-700"
              >
                Ändern
              </Link>
            </div>
          </div>
        </div>
      </aside>

      <div className="flex min-h-screen flex-col">
        {/* Topbar */}
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-3 border-b border-line bg-surface/85 px-4 backdrop-blur sm:px-6">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              className="grid h-10 w-10 place-items-center rounded-xl text-ink-600 hover:bg-ink-100 lg:hidden"
              aria-label="Menü öffnen"
            >
              <Icon name="menu" size={20} />
            </button>
            <div className="lg:hidden">
              <Logo href="/dashboard" compact />
            </div>
            <div className="hidden sm:block">
              <p className="text-sm font-semibold text-ink-900">{officeName}</p>
              <p className="text-xs text-ink-400">Digitales Büro</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Badge tone={state.activated ? "live" : "neutral"} dot pulse={state.activated}>
              {state.activated ? "Aktiv" : "In Einrichtung"}
            </Badge>
            <span className="hidden rounded-full bg-brand-50 px-3 py-1 text-xs font-medium text-brand-700 sm:inline">
              {plan.name}
            </span>
          </div>
        </header>

        <main className="flex-1">{children}</main>
      </div>

      {/* Mobile drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div
            className="absolute inset-0 bg-ink-900/40"
            onClick={() => setMobileOpen(false)}
          />
          <div className="absolute left-0 top-0 flex h-full w-72 flex-col border-r border-line bg-surface">
            <div className="flex h-16 items-center justify-between px-5">
              <Logo href="/dashboard" />
              <button
                type="button"
                onClick={() => setMobileOpen(false)}
                className="grid h-9 w-9 place-items-center rounded-lg text-ink-500 hover:bg-ink-100"
                aria-label="Menü schließen"
              >
                <Icon name="x" size={18} />
              </button>
            </div>
            <nav className="flex-1 space-y-1 px-3 py-2">
              {NAV_ITEMS.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  className={cn(
                    "flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors",
                    isActive(item.href)
                      ? "bg-brand-50 text-brand-700"
                      : "text-ink-600 hover:bg-ink-50",
                  )}
                >
                  <Icon name={item.icon} size={19} />
                  {item.label}
                </Link>
              ))}
            </nav>
          </div>
        </div>
      )}

      <AskOffice />
    </div>
  );
}
