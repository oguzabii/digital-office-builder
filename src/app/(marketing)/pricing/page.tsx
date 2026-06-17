import type { Metadata } from "next";
import { Button } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";
import { PricingTable } from "@/components/marketing/PricingTable";

export const metadata: Metadata = {
  title: "Preise",
  description:
    "Faire, einfache Preise für Ihr digitales Büro — von Free bis Business, inklusive Add-ons.",
};

export default function PricingPage() {
  return (
    <>
      <section className="border-b border-line bg-surface/60">
        <div className="mx-auto max-w-6xl px-5 py-16 text-center">
          <p className="text-sm font-semibold uppercase tracking-wide text-brand-600">
            Preise
          </p>
          <h1 className="mx-auto mt-2 max-w-2xl text-4xl font-semibold tracking-tight text-ink-900">
            Wählen Sie das Paket für Ihr digitales Büro.
          </h1>
          <p className="mx-auto mt-4 max-w-xl text-ink-600">
            Starten Sie kostenlos und wechseln Sie jederzeit. Alle Preise in CHF
            pro Monat, monatlich kündbar.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-5 py-14">
        <PricingTable showAddOns />

        <div className="mt-12 rounded-card border border-line bg-surface p-6 shadow-soft">
          <div className="flex items-start gap-3">
            <Icon name="info" size={20} className="mt-0.5 text-brand-500" />
            <div>
              <h3 className="font-semibold text-ink-900">
                Ehrlicher Hinweis zur Zahlung
              </h3>
              <p className="mt-1.5 max-w-3xl text-sm text-ink-600">
                In dieser Version (v0.1) ist die Online-Zahlung noch nicht live
                verbunden. Der Free-Weg funktioniert vollständig. Bezahlte Pakete
                sind technisch vorbereitet (Stripe), werden aber erst aktiv, wenn
                die Zahlung konfiguriert ist. Es werden keine echten Zahlungen
                vorgetäuscht.
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-5 pb-20">
        <div className="rounded-card bg-linear-to-br from-brand-600 to-brand-800 px-8 py-12 text-center shadow-lift">
          <h2 className="text-2xl font-semibold tracking-tight text-white sm:text-3xl">
            Bereit, Ihr Büro zu bauen?
          </h2>
          <div className="mt-7 flex justify-center">
            <Button
              href="/signup"
              size="lg"
              className="bg-white text-brand-700 hover:bg-brand-50"
            >
              Kostenlos starten
              <Icon name="arrow-right" size={18} />
            </Button>
          </div>
        </div>
      </section>
    </>
  );
}
