"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useOfficeState } from "@/components/providers/OfficeStateProvider";
import { PageHeader } from "@/components/app-shell/PageHeader";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";
import { Field, inputClass, selectClass } from "@/components/ui/Field";
import { Notice } from "@/components/ui/Notice";
import { cn } from "@/lib/cn";
import { formatMoney } from "@/lib/pricing";
import { ruleTypeMeta } from "@/lib/pricing-rules";
import {
  type OfferInputs,
  computeOffer,
  makeOffer,
} from "@/lib/offers";

const DRIVER_LABELS: Record<string, string> = {
  hours: "Stunden",
  rooms: "Zimmer",
  area: "Fläche (m²)",
  quantity: "Anzahl (Stück)",
};

export default function NewOfferPage() {
  const router = useRouter();
  const { ready, state, update } = useOfficeState();
  const currency = state.company.currency;

  const activeServices = state.services.filter((s) => s.active);
  const [serviceId, setServiceId] = useState("");
  const [customer, setCustomer] = useState({ name: "", email: "", phone: "", address: "" });
  const [inputs, setInputs] = useState<OfferInputs>({ hours: 0, rooms: 0, area: 0, quantity: 0 });
  const [addOnIds, setAddOnIds] = useState<string[]>([]);
  const [preferredDate, setPreferredDate] = useState("");
  const [notes, setNotes] = useState("");
  const [error, setError] = useState<string | null>(null);

  const service = activeServices.find((s) => s.id === serviceId) ?? activeServices[0];
  const effectiveServiceId = service?.id ?? "";

  const serviceRules = state.pricingRules.filter(
    (r) => r.serviceId === effectiveServiceId,
  );
  const globalAddOns = state.pricingRules.filter(
    (r) => r.serviceId === null && r.active && r.type !== "custom_note",
  );

  const drivers = Array.from(
    new Set(
      serviceRules
        .filter((r) => r.active && ruleTypeMeta(r.type).isBase)
        .map((r) => ruleTypeMeta(r.type).driver)
        .filter((d): d is NonNullable<typeof d> => d !== null),
    ),
  );

  const totals = computeOffer({
    serviceRules,
    selectedAddOns: globalAddOns.filter((r) => addOnIds.includes(r.id)),
    inputs,
  });

  if (!ready) {
    return (
      <div className="mx-auto max-w-5xl px-5 py-16 text-sm text-ink-400">
        Wird geladen…
      </div>
    );
  }

  if (activeServices.length === 0) {
    return (
      <div className="mx-auto max-w-2xl px-5 py-8 sm:px-6">
        <PageHeader title="Neue Offerte" />
        <Card className="mt-6 p-6 text-center">
          <p className="text-sm text-ink-500">
            Für eine Offerte brauchen Sie zuerst Leistungen und Preisregeln.
          </p>
          <Button href="/onboarding" className="mt-4">
            Leistungen einrichten
          </Button>
        </Card>
      </div>
    );
  }

  function setInput(key: keyof OfferInputs, value: number) {
    setInputs((prev) => ({ ...prev, [key]: value }));
  }

  function createOffer() {
    if (!customer.name.trim()) {
      setError("Bitte geben Sie mindestens einen Kundennamen ein.");
      return;
    }
    if (!service) {
      setError("Bitte wählen Sie eine Leistung.");
      return;
    }
    setError(null);
    const offer = makeOffer({
      customer,
      service,
      inputs,
      addOnIds,
      preferredDate,
      notes,
      currency,
      totals,
      createdAt: new Date().toISOString(),
    });
    update((p) => ({ ...p, offers: [offer, ...p.offers] }));
    router.push("/offers");
  }

  return (
    <div className="mx-auto max-w-5xl px-5 py-8 sm:px-6">
      <PageHeader
        title="Neue Offerte"
        description="Erfassen Sie die Kundendaten — der Preis wird aus Ihren Preisregeln berechnet."
      >
        <Button href="/offers" variant="ghost">
          Abbrechen
        </Button>
      </PageHeader>

      <div className="mt-6 grid gap-5 lg:grid-cols-[1fr_360px]">
        {/* Form */}
        <div className="space-y-5">
          <Card className="p-6">
            <h2 className="font-semibold text-ink-900">Kunde</h2>
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <Field label="Name" htmlFor="cu-name">
                <input
                  id="cu-name"
                  className={inputClass}
                  value={customer.name}
                  onChange={(e) => setCustomer({ ...customer, name: e.target.value })}
                  placeholder="Kundenname"
                />
              </Field>
              <Field label="E-Mail" htmlFor="cu-email">
                <input
                  id="cu-email"
                  className={inputClass}
                  value={customer.email}
                  onChange={(e) => setCustomer({ ...customer, email: e.target.value })}
                  placeholder="kunde@mail.ch"
                />
              </Field>
              <Field label="Telefon" htmlFor="cu-phone">
                <input
                  id="cu-phone"
                  className={inputClass}
                  value={customer.phone}
                  onChange={(e) => setCustomer({ ...customer, phone: e.target.value })}
                  placeholder="+41 …"
                />
              </Field>
              <Field label="Adresse" htmlFor="cu-addr">
                <input
                  id="cu-addr"
                  className={inputClass}
                  value={customer.address}
                  onChange={(e) => setCustomer({ ...customer, address: e.target.value })}
                  placeholder="Strasse, Ort"
                />
              </Field>
            </div>
          </Card>

          <Card className="p-6">
            <h2 className="font-semibold text-ink-900">Leistung</h2>
            <div className="mt-4 space-y-4">
              <Field label="Gewünschte Leistung" htmlFor="of-service">
                <select
                  id="of-service"
                  className={selectClass}
                  value={effectiveServiceId}
                  onChange={(e) => {
                    setServiceId(e.target.value);
                    setAddOnIds([]);
                  }}
                >
                  {activeServices.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.name}
                    </option>
                  ))}
                </select>
              </Field>

              {drivers.length > 0 && (
                <div className="grid gap-4 sm:grid-cols-3">
                  {drivers.map((d) => (
                    <Field key={d} label={DRIVER_LABELS[d]} htmlFor={`in-${d}`}>
                      <input
                        id={`in-${d}`}
                        type="number"
                        min={0}
                        className={inputClass}
                        value={inputs[d as keyof OfferInputs] || ""}
                        onChange={(e) =>
                          setInput(d as keyof OfferInputs, Number(e.target.value) || 0)
                        }
                        placeholder="0"
                      />
                    </Field>
                  ))}
                </div>
              )}

              {globalAddOns.length > 0 && (
                <div>
                  <p className="mb-2 text-sm font-medium text-ink-700">Add-ons</p>
                  <div className="flex flex-wrap gap-2">
                    {globalAddOns.map((a) => {
                      const on = addOnIds.includes(a.id);
                      return (
                        <button
                          key={a.id}
                          type="button"
                          onClick={() =>
                            setAddOnIds((prev) =>
                              on ? prev.filter((x) => x !== a.id) : [...prev, a.id],
                            )
                          }
                          className={cn(
                            "inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-medium",
                            on
                              ? "border-brand-400 bg-brand-50 text-brand-700"
                              : "border-line text-ink-600 hover:border-ink-300",
                          )}
                        >
                          {on && <Icon name="check" size={13} />}
                          {a.name}{" "}
                          {a.type === "percentage_surcharge"
                            ? `+${a.amount}%`
                            : `+${formatMoney(a.amount, currency)}`}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              <div className="grid gap-4 sm:grid-cols-2">
                <Field label="Wunschtermin" htmlFor="of-date">
                  <input
                    id="of-date"
                    type="date"
                    className={inputClass}
                    value={preferredDate}
                    onChange={(e) => setPreferredDate(e.target.value)}
                  />
                </Field>
              </div>
              <Field label="Notizen" htmlFor="of-notes">
                <textarea
                  id="of-notes"
                  rows={2}
                  className={cn(inputClass, "h-auto py-2.5")}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Besondere Wünsche…"
                />
              </Field>
            </div>
          </Card>

          {error && <p className="text-sm text-rose-500">{error}</p>}
        </div>

        {/* Live preview */}
        <div className="lg:sticky lg:top-20 lg:self-start">
          <Card className="overflow-hidden p-0">
            <div className="border-b border-line bg-ink-50 px-5 py-3 text-xs font-medium uppercase tracking-wide text-ink-400">
              Offerten-Vorschau
            </div>
            <div className="p-5">
              <p className="text-sm font-semibold text-ink-900">
                {state.company.name || "Ihre Firma"}
              </p>
              <p className="text-xs text-ink-400">
                {customer.name || "Kunde"} · {service?.name}
              </p>
              <ul className="mt-4 space-y-1.5 text-sm">
                {totals.lineItems.length === 0 ? (
                  <li className="text-ink-400">Noch keine Positionen.</li>
                ) : (
                  totals.lineItems.map((li) => (
                    <li key={li.id} className="flex justify-between gap-3">
                      <span className="text-ink-600">
                        {li.label}
                        {li.detail && (
                          <span className="text-ink-400"> · {li.detail}</span>
                        )}
                      </span>
                      <span className="font-medium text-ink-900">
                        {formatMoney(li.amount, currency)}
                      </span>
                    </li>
                  ))
                )}
              </ul>
              <div className="mt-4 space-y-1 border-t border-line pt-3 text-sm">
                <Row label="Zwischensumme" value={formatMoney(totals.subtotal, currency)} />
                {totals.surcharge !== 0 && (
                  <Row label="Zuschläge / Add-ons" value={formatMoney(totals.surcharge, currency)} />
                )}
                <div className="flex justify-between pt-1 text-base font-semibold text-ink-900">
                  <span>Total</span>
                  <span>{formatMoney(totals.total, currency)}</span>
                </div>
              </div>
            </div>
          </Card>
          <Button onClick={createOffer} fullWidth size="lg" className="mt-4">
            Offerte erstellen
            <Icon name="arrow-right" size={18} />
          </Button>
          <Notice tone="info" className="mt-3">
            Wird als Entwurf gespeichert. Es wird nichts automatisch versendet.
          </Notice>
        </div>
      </div>
    </div>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between text-ink-500">
      <span>{label}</span>
      <span className="font-medium text-ink-700">{value}</span>
    </div>
  );
}
