"use client";

import { useMemo, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/cn";
import { useOfficeState } from "@/components/providers/OfficeStateProvider";
import { Icon } from "@/components/ui/Icon";
import { getPlan, planIncludesAskOffice, planMeets } from "@/lib/pricing";
import { DEPARTMENTS } from "@/lib/departments";
import { WORKERS, availableWorkerCount } from "@/lib/workers";
import { servicesMissingPricing } from "@/lib/pricing-rules";
import {
  type AskContext,
  type AskMessage,
  answer,
  greeting,
  quickSuggestions,
  type Lang,
} from "@/lib/ask-office";
import {
  activeServices,
  nextAction,
  setupGaps,
  selectedWorkers,
  workersInDepartment,
} from "@/lib/office-state";

const DEPARTMENT_KEYWORDS: Record<string, string[]> = {
  ceo: ["leitung", "ceo", "chef", "yönetim", "control"],
  sales: ["sales", "verkauf", "satış", "satis", "vertrieb"],
  "customer-success": ["kunde", "kundenbetreuung", "success", "müşteri", "musteri", "support"],
  "product-growth": ["produkt", "product", "growth", "wachstum", "ürün", "urun"],
  finance: ["finanz", "finance", "geld", "rechnung", "finans", "muhasebe"],
  security: ["sicher", "security", "infrastruktur", "güvenlik", "guvenlik"],
  data: ["daten", "data", "analyse", "analytics", "veri", "rapor"],
  partnerships: ["partner", "ökosystem", "okosystem", "ortak"],
  strategy: ["strategie", "strategy", "expansion", "strateji", "plan"],
};

export function AskOffice() {
  const pathname = usePathname();
  const { state } = useOfficeState();
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState("");
  const [lang, setLang] = useState<Lang>("de");
  const idRef = useRef(0);
  const scrollRef = useRef<HTMLDivElement>(null);

  const hasAskOffice = planIncludesAskOffice(state.planId);

  const nextId = () => {
    idRef.current += 1;
    return `m-${idRef.current}`;
  };

  const [messages, setMessages] = useState<AskMessage[]>(() => [
    { id: "m-0", role: "assistant", text: greeting("de") },
  ]);

  const ctx: AskContext = useMemo(() => {
    const plan = getPlan(state.planId);
    return {
      route: pathname,
      planId: state.planId,
      planName: plan.name,
      hasAskOffice,
      companyName: state.company.name.trim() || "Ihr Büro",
      currency: state.company.currency,
      setupGaps: setupGaps(state).map((g) => g.label),
      nextActionLabel: nextAction(state)?.label ?? null,
      workerCount: selectedWorkers(state).length,
      workerLimit: plan.limits.workers,
      availableWorkerCount: availableWorkerCount(state.planId),
      totalWorkerRoles: WORKERS.length,
      serviceNames: activeServices(state)
        .map((s) => s.name)
        .filter(Boolean),
      ruleCount: state.pricingRules.length,
      offerCount: state.offers.length,
      missingPricingServices: servicesMissingPricing(
        state.services,
        state.pricingRules,
      ).map((s) => s.name),
      departments: DEPARTMENTS.map((d) => ({
        id: d.id,
        nameDe: d.nameDe,
        name: d.name,
        workerCount: workersInDepartment(state, d.id).length,
        workerNames: workersInDepartment(state, d.id).map((w) => w.labelDe),
        unlocked: planMeets(state.planId, d.minPlan),
        keywords: DEPARTMENT_KEYWORDS[d.id] ?? [],
      })),
    };
  }, [state, pathname, hasAskOffice]);

  function send(text: string) {
    const trimmed = text.trim();
    if (!trimmed) return;
    const userMsg: AskMessage = { id: nextId(), role: "user", text: trimmed };
    const result = answer(trimmed, ctx);
    const botMsg: AskMessage = { id: nextId(), role: "assistant", text: result.text };
    setMessages((prev) => [...prev, userMsg, botMsg]);
    setLang(result.lang);
    setInput("");
    requestAnimationFrame(() => {
      scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight });
    });
  }

  return (
    <>
      {/* Floating trigger */}
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className="fixed bottom-5 right-5 z-50 inline-flex h-12 items-center gap-2 rounded-full bg-linear-to-br from-brand-500 to-brand-700 px-5 text-sm font-medium text-white shadow-lift transition-transform hover:scale-[1.02]"
        aria-label="Ask Office öffnen"
      >
        <Icon name="sparkles" size={18} filled />
        Ask Office
      </button>

      {open && (
        <div className="fixed bottom-20 right-5 z-50 flex max-h-[70vh] w-[calc(100vw-2.5rem)] max-w-sm flex-col overflow-hidden rounded-card border border-line bg-surface shadow-lift">
          {/* Header */}
          <div className="flex items-center justify-between gap-2 border-b border-line px-4 py-3">
            <div className="flex items-center gap-2">
              <span className="grid h-8 w-8 place-items-center rounded-lg bg-brand-50 text-brand-600">
                <Icon name="sparkles" size={17} filled />
              </span>
              <div>
                <p className="text-sm font-semibold text-ink-900">Ask Office</p>
                <p className="text-[11px] text-ink-400">
                  Lokaler Assistent · keine externe KI verbunden
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="grid h-8 w-8 place-items-center rounded-lg text-ink-400 hover:bg-ink-100"
              aria-label="Schließen"
            >
              <Icon name="x" size={16} />
            </button>
          </div>

          {!hasAskOffice ? (
            <div className="flex flex-1 flex-col items-center justify-center gap-3 p-6 text-center">
              <span className="grid h-12 w-12 place-items-center rounded-full bg-ink-100 text-ink-400">
                <Icon name="lock" size={22} />
              </span>
              <p className="text-sm font-medium text-ink-900">
                Ask Office ist ab dem Pro-Paket verfügbar.
              </p>
              <p className="text-sm text-ink-500">
                In Ihrem aktuellen Paket ({getPlan(state.planId).name}) ist Ask
                Office noch gesperrt.
              </p>
              <Link
                href="/pricing"
                className="mt-1 inline-flex h-10 items-center rounded-full bg-brand-600 px-5 text-sm font-medium text-white hover:bg-brand-700"
              >
                Pakete ansehen
              </Link>
            </div>
          ) : (
            <>
              {/* Messages */}
              <div ref={scrollRef} className="flex-1 space-y-3 overflow-y-auto p-4">
                {messages.map((m) => (
                  <div
                    key={m.id}
                    className={cn(
                      "flex",
                      m.role === "user" ? "justify-end" : "justify-start",
                    )}
                  >
                    <div
                      className={cn(
                        "max-w-[85%] whitespace-pre-line rounded-2xl px-3.5 py-2.5 text-sm",
                        m.role === "user"
                          ? "bg-brand-600 text-white"
                          : "bg-ink-100 text-ink-800",
                      )}
                    >
                      {m.text}
                    </div>
                  </div>
                ))}
              </div>

              {/* Quick suggestions */}
              {messages.length <= 1 && (
                <div className="flex flex-wrap gap-2 px-4 pb-3">
                  {quickSuggestions(lang).map((s) => (
                    <button
                      key={s}
                      type="button"
                      onClick={() => send(s)}
                      className="rounded-full border border-line bg-surface px-3 py-1.5 text-xs text-ink-600 hover:border-brand-300 hover:text-brand-700"
                    >
                      {s}
                    </button>
                  ))}
                </div>
              )}

              {/* Input */}
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  send(input);
                }}
                className="flex items-center gap-2 border-t border-line p-3"
              >
                <input
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  placeholder="Fragen Sie Ihr Büro…"
                  className="h-10 flex-1 rounded-full border border-line bg-canvas px-4 text-sm text-ink-900 placeholder:text-ink-400 focus:border-brand-400 focus:outline-none focus:ring-2 focus:ring-brand-200"
                />
                <button
                  type="submit"
                  className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-brand-600 text-white hover:bg-brand-700"
                  aria-label="Senden"
                >
                  <Icon name="send" size={18} />
                </button>
              </form>
            </>
          )}
        </div>
      )}
    </>
  );
}
