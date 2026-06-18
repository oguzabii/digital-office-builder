"use client";

import { useState } from "react";
import Link from "next/link";
import { useOfficeState } from "@/components/providers/OfficeStateProvider";
import { PageHeader } from "@/components/app-shell/PageHeader";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";
import { inputClass } from "@/components/ui/Field";
import { cn } from "@/lib/cn";
import { getPlan, formatMoney } from "@/lib/pricing";
import { TEMPLATE_PRESETS, templateFromPreset } from "@/lib/offer-templates";

export default function OffersPage() {
  const { ready, state, update } = useOfficeState();
  const plan = getPlan(state.planId);
  const templateLocked = plan.limits.templates === 0;
  const [editingTemplate, setEditingTemplate] = useState(false);
  const [openOfferId, setOpenOfferId] = useState<string | null>(null);
  const tpl = state.offerTemplate;

  function removeOffer(id: string) {
    update((p) => ({ ...p, offers: p.offers.filter((o) => o.id !== id) }));
  }

  if (!ready) {
    return (
      <div className="mx-auto max-w-4xl px-5 py-16 text-sm text-ink-400">
        Offerten werden geladen…
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-4xl px-5 py-8 sm:px-6">
      <PageHeader
        title="Offerten"
        description="Erstellen Sie Offerten aus Kundendaten und Ihren Preisregeln."
      >
        <Button href="/offers/new">
          <Icon name="plus" size={17} /> Neue Offerte
        </Button>
      </PageHeader>

      {/* Offer template */}
      {templateLocked ? (
        <Card className="mt-6 p-6">
          <div className="flex items-center gap-3">
            <span className="grid h-11 w-11 place-items-center rounded-xl bg-ink-100 text-ink-400">
              <Icon name="lock" size={22} />
            </span>
            <div>
              <h2 className="font-semibold text-ink-900">
                Offerten-Vorlagen ab dem Starter-Paket
              </h2>
              <p className="text-sm text-ink-500">
                Im Free-Paket ist noch keine Vorlage enthalten.
              </p>
            </div>
          </div>
          <Link
            href="/pricing"
            className="mt-4 inline-flex items-center gap-1.5 text-sm font-medium text-brand-600 hover:text-brand-700"
          >
            Pakete ansehen <Icon name="chevron-right" size={16} />
          </Link>
        </Card>
      ) : (
        <Card className="mt-6 p-6">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="font-semibold text-ink-900">Offerten-Vorlage</h2>
              <p className="text-sm text-ink-500">
                {tpl.configured
                  ? "Wird für neue Offerten verwendet."
                  : "Noch nicht übernommen."}
              </p>
            </div>
            <div className="flex items-center gap-2">
              <Badge tone={tpl.configured ? "live" : "neutral"} dot>
                {tpl.configured ? "Bereit" : "Offen"}
              </Badge>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setEditingTemplate((v) => !v)}
              >
                {editingTemplate ? "Schliessen" : "Bearbeiten"}
              </Button>
            </div>
          </div>

          {editingTemplate && (
            <div className="mt-5 space-y-4 border-t border-line pt-5">
              <div className="flex flex-wrap gap-2">
                {TEMPLATE_PRESETS.map((preset) => (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() =>
                      update((p) => ({
                        ...p,
                        offerTemplate: {
                          ...templateFromPreset(preset.id),
                          configured: p.offerTemplate.configured,
                        },
                      }))
                    }
                    className={cn(
                      "inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-medium",
                      tpl.presetId === preset.id
                        ? "border-brand-300 bg-brand-50 text-brand-700"
                        : "border-line text-ink-600 hover:border-ink-300",
                    )}
                  >
                    <span>{preset.glyph}</span> {preset.label}
                  </button>
                ))}
              </div>
              <textarea
                rows={2}
                className={cn(inputClass, "h-auto py-2.5")}
                value={tpl.intro}
                onChange={(e) =>
                  update((p) => ({ ...p, offerTemplate: { ...p.offerTemplate, intro: e.target.value } }))
                }
                placeholder="Einleitung"
              />
              <textarea
                rows={2}
                className={cn(inputClass, "h-auto py-2.5")}
                value={tpl.terms}
                onChange={(e) =>
                  update((p) => ({ ...p, offerTemplate: { ...p.offerTemplate, terms: e.target.value } }))
                }
                placeholder="Konditionen"
              />
              <input
                className={inputClass}
                value={tpl.footer}
                onChange={(e) =>
                  update((p) => ({ ...p, offerTemplate: { ...p.offerTemplate, footer: e.target.value } }))
                }
                placeholder="Fusszeile"
              />
              <Button
                variant="outline"
                onClick={() =>
                  update((p) => ({ ...p, offerTemplate: { ...p.offerTemplate, configured: true } }))
                }
              >
                Vorlage übernehmen
              </Button>
            </div>
          )}
        </Card>
      )}

      {/* Offer drafts */}
      <div className="mt-6">
        <h2 className="text-sm font-semibold uppercase tracking-wide text-ink-500">
          Entwürfe ({state.offers.length})
        </h2>
        {state.offers.length === 0 ? (
          <Card className="mt-3 p-8 text-center">
            <p className="text-sm text-ink-500">
              Noch keine Offerten. Erstellen Sie Ihre erste Offerte aus
              Kundendaten.
            </p>
            <Button href="/offers/new" className="mt-4">
              <Icon name="plus" size={16} /> Neue Offerte
            </Button>
          </Card>
        ) : (
          <div className="mt-3 space-y-3">
            {state.offers.map((offer) => {
              const open = openOfferId === offer.id;
              return (
                <Card key={offer.id} className="overflow-hidden">
                  <button
                    type="button"
                    onClick={() => setOpenOfferId(open ? null : offer.id)}
                    className="flex w-full items-center gap-4 p-4 text-left"
                  >
                    <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-ink-100 text-ink-600">
                      <Icon name="offers" size={20} />
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="truncate font-medium text-ink-900">
                        {offer.customer.name || "Unbenannter Kunde"}
                      </p>
                      <p className="truncate text-xs text-ink-400">
                        {offer.serviceName} ·{" "}
                        {new Date(offer.createdAt).toLocaleDateString("de-CH")}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="font-semibold text-ink-900">
                        {formatMoney(offer.total, offer.currency)}
                      </p>
                      <Badge tone="neutral">Entwurf</Badge>
                    </div>
                    <Icon
                      name="chevron-right"
                      size={18}
                      className={cn(
                        "text-ink-300 transition-transform",
                        open && "rotate-90",
                      )}
                    />
                  </button>

                  {open && (
                    <div className="border-t border-line bg-ink-50/40 p-5">
                      {tpl.intro && (
                        <p className="text-sm text-ink-600">{tpl.intro}</p>
                      )}
                      <ul className="mt-3 space-y-1.5 text-sm">
                        {offer.lineItems.map((li) => (
                          <li key={li.id} className="flex justify-between gap-3">
                            <span className="text-ink-600">
                              {li.label}
                              {li.detail && (
                                <span className="text-ink-400"> · {li.detail}</span>
                              )}
                            </span>
                            <span className="font-medium text-ink-900">
                              {formatMoney(li.amount, offer.currency)}
                            </span>
                          </li>
                        ))}
                      </ul>
                      <div className="mt-3 flex justify-between border-t border-line pt-3 text-base font-semibold text-ink-900">
                        <span>Total</span>
                        <span>{formatMoney(offer.total, offer.currency)}</span>
                      </div>
                      {(offer.customer.email || offer.customer.phone) && (
                        <p className="mt-3 text-xs text-ink-400">
                          {offer.customer.email}
                          {offer.customer.email && offer.customer.phone ? " · " : ""}
                          {offer.customer.phone}
                        </p>
                      )}
                      {tpl.terms && (
                        <p className="mt-3 text-xs text-ink-400">{tpl.terms}</p>
                      )}
                      <div className="mt-4 flex gap-2">
                        <button
                          type="button"
                          onClick={() => removeOffer(offer.id)}
                          className="inline-flex items-center gap-1.5 rounded-full border border-line px-3 py-1.5 text-xs text-ink-500 hover:border-rose-500/40 hover:text-rose-500"
                        >
                          <Icon name="trash" size={14} /> Löschen
                        </button>
                      </div>
                    </div>
                  )}
                </Card>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
