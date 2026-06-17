import Link from "next/link";
import { Button } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";
import { PricingTable } from "@/components/marketing/PricingTable";
import { LandingOfficePreview } from "@/components/marketing/LandingOfficePreview";
import { WORKERS } from "@/lib/workers";
import { getDepartment } from "@/lib/departments";

export default function LandingPage() {
  return (
    <>
      {/* 1 — Hero */}
      <section className="relative overflow-hidden">
        <div className="pointer-events-none absolute inset-x-0 -top-40 h-80 bg-linear-to-b from-brand-100/60 to-transparent blur-2xl" />
        <div className="mx-auto grid max-w-6xl items-center gap-12 px-5 pb-16 pt-16 lg:grid-cols-2 lg:pt-24">
          <div>
            <span className="inline-flex items-center gap-2 rounded-full border border-line bg-surface px-3 py-1 text-xs font-medium text-ink-600 shadow-sm">
              <span className="h-1.5 w-1.5 rounded-full bg-brand-500" />
              Ihr digitales Büro mit KI-Mitarbeitern
            </span>
            <h1 className="mt-5 text-4xl font-semibold leading-[1.1] tracking-tight text-ink-900 sm:text-5xl">
              Bauen Sie Ihr digitales Büro mit KI-Mitarbeitern.
            </h1>
            <p className="mt-5 max-w-xl text-lg leading-relaxed text-ink-600">
              Erstellen Sie Ihr digitales Büro, wählen Sie KI-Mitarbeiter aus und
              lassen Sie tägliche Büroarbeit digital erledigen.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Button href="/signup" size="lg">
                Kostenlos starten
                <Icon name="arrow-right" size={18} />
              </Button>
              <Button href="/pricing" size="lg" variant="outline">
                Preise ansehen
              </Button>
            </div>
            <p className="mt-5 text-sm text-ink-400">
              Kostenlos starten · Keine Kreditkarte nötig · In Minuten eingerichtet
            </p>
          </div>
          <div className="lg:pl-4">
            <LandingOfficePreview />
          </div>
        </div>
      </section>

      {/* 2 — Problem */}
      <Section id="problem" eyebrow="Das Problem" title="Ein normales Büro ist teuer und langsam.">
        <p className="max-w-2xl text-ink-600">
          Ein normales Büro hat Mitarbeiter, Miete, Gehälter und viel manuelle
          Arbeit. Vieles bleibt liegen, weil Zeit und Überblick fehlen.
        </p>
        <div className="mt-8 grid gap-4 sm:grid-cols-3">
          {[
            {
              glyph: "💸",
              title: "Hohe Fixkosten",
              text: "Gehälter, Miete und Tools summieren sich Monat für Monat.",
            },
            {
              glyph: "🔁",
              title: "Manuelle Arbeit",
              text: "Anfragen, Angebote und Nachfassen kosten täglich Stunden.",
            },
            {
              glyph: "🌫️",
              title: "Wenig Überblick",
              text: "Was ist offen? Was wartet auf Freigabe? Oft unklar.",
            },
          ].map((card) => (
            <div
              key={card.title}
              className="rounded-card border border-line bg-surface p-6 shadow-soft"
            >
              <span className="text-2xl" aria-hidden>
                {card.glyph}
              </span>
              <h3 className="mt-3 font-semibold text-ink-900">{card.title}</h3>
              <p className="mt-1.5 text-sm text-ink-600">{card.text}</p>
            </div>
          ))}
        </div>
      </Section>

      {/* 3 — Solution */}
      <Section
        id="solution"
        eyebrow="Die Lösung"
        title="Ein digitales Büro, das für Sie arbeitet."
        tinted
      >
        <p className="max-w-2xl text-ink-600">
          Mit Digital Office Builder bauen Sie ein digitales Büro mit
          KI-Mitarbeitern, die tägliche Büroarbeit übernehmen — verständlich
          aufgebaut wie ein echtes Büro mit Abteilungen.
        </p>
        <div className="mt-8 grid gap-4 sm:grid-cols-2">
          {[
            {
              icon: "workers" as const,
              title: "KI-Mitarbeiter statt To-do-Listen",
              text: "Digitale Mitarbeiter für Verkauf, Offerten, Nachfassen, Finanzen und mehr.",
            },
            {
              icon: "office" as const,
              title: "Ein sichtbares Büro",
              text: "Abteilungen, Schreibtische und Status — als visuelles Büro, nicht als Tabelle.",
            },
            {
              icon: "bolt" as const,
              title: "Tägliche Arbeit digital erledigt",
              text: "Anfragen bearbeiten, Angebote vorbereiten, Termine planen — automatisch vorbereitet.",
            },
            {
              icon: "check" as const,
              title: "Sie behalten die Kontrolle",
              text: "Wichtige Schritte kommen als Freigabe zu Ihnen, bevor etwas passiert.",
            },
          ].map((card) => (
            <div
              key={card.title}
              className="flex gap-4 rounded-card border border-line bg-surface p-6 shadow-soft"
            >
              <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-brand-50 text-brand-600">
                <Icon name={card.icon} size={22} />
              </span>
              <div>
                <h3 className="font-semibold text-ink-900">{card.title}</h3>
                <p className="mt-1.5 text-sm text-ink-600">{card.text}</p>
              </div>
            </div>
          ))}
        </div>
      </Section>

      {/* 4 — How it works */}
      <Section id="how" eyebrow="So funktioniert's" title="In vier Schritten zum digitalen Büro.">
        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[
            { n: "1", title: "Registrieren", text: "Konto erstellen und kostenlos starten." },
            { n: "2", title: "Paket wählen", text: "Free oder ein passendes Paket auswählen." },
            { n: "3", title: "Büro bauen", text: "Bürotyp, KI-Mitarbeiter, Mailbox und Vorlagen einrichten." },
            { n: "4", title: "Live schalten", text: "Büro aktivieren und im Office View arbeiten lassen." },
          ].map((step) => (
            <div
              key={step.n}
              className="rounded-card border border-line bg-surface p-6 shadow-soft"
            >
              <span className="grid h-9 w-9 place-items-center rounded-full bg-ink-900 text-sm font-semibold text-white">
                {step.n}
              </span>
              <h3 className="mt-4 font-semibold text-ink-900">{step.title}</h3>
              <p className="mt-1.5 text-sm text-ink-600">{step.text}</p>
            </div>
          ))}
        </div>
      </Section>

      {/* 5 — Digital workers */}
      <Section
        id="workers"
        eyebrow="Digitale Mitarbeiter"
        title="Ihr Team aus KI-Mitarbeitern."
        tinted
      >
        <p className="max-w-2xl text-ink-600">
          Stellen Sie Ihr Büro mit digitalen Mitarbeitern zusammen — je nach
          Paket vom ersten Büro-Manager bis zum kompletten Team.
        </p>
        <div className="mt-8 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {WORKERS.map((worker) => {
            const dept = getDepartment(worker.department);
            return (
              <div
                key={worker.id}
                className="flex items-start gap-3 rounded-2xl border border-line bg-surface p-4 shadow-soft"
              >
                <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-ink-100 text-xl">
                  {worker.avatar}
                </span>
                <div className="min-w-0">
                  <p className="truncate font-medium text-ink-900">
                    {worker.labelDe}
                  </p>
                  <p className="text-xs text-ink-400">{dept.nameDe}</p>
                  <p className="mt-1 text-sm text-ink-600">
                    {worker.description}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </Section>

      {/* 6 — Office View preview */}
      <Section id="office" eyebrow="Office View" title="Sehen Sie Ihr Büro arbeiten.">
        <div className="grid items-center gap-10 lg:grid-cols-2">
          <div>
            <p className="text-ink-600">
              Der Office View ist kein langweiliges Dashboard. Es ist Ihr
              visuelles Büro: Abteilungen als Räume, KI-Mitarbeiter an
              Schreibtischen, Status und Aktivität auf einen Blick.
            </p>
            <ul className="mt-6 space-y-3">
              {[
                {
                  title: "Live-Modus",
                  text: "Zeigt Status, Aufgaben und welche Abteilungen gerade arbeiten.",
                },
                {
                  title: "Edit-Modus",
                  text: "Büro einrichten: Schreibtische, Deko und Mitarbeiter platzieren.",
                },
                {
                  title: "Eigenes Layout",
                  text: "Räume, Möbel und Mitarbeiter so anordnen, wie es zu Ihnen passt.",
                },
              ].map((item) => (
                <li key={item.title} className="flex gap-3">
                  <Icon
                    name="check"
                    size={18}
                    className="mt-0.5 text-brand-500"
                  />
                  <span>
                    <span className="font-medium text-ink-900">
                      {item.title}.
                    </span>{" "}
                    <span className="text-ink-600">{item.text}</span>
                  </span>
                </li>
              ))}
            </ul>
            <div className="mt-8">
              <Button href="/signup" variant="secondary">
                Eigenes Büro bauen
                <Icon name="arrow-right" size={18} />
              </Button>
            </div>
          </div>
          <LandingOfficePreview />
        </div>
      </Section>

      {/* 7 — Pricing */}
      <Section
        id="pricing"
        eyebrow="Preise"
        title="Faire Preise, einfach verständlich."
        tinted
      >
        <PricingTable showAddOns={false} />
        <div className="mt-8">
          <Link
            href="/pricing"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-brand-600 hover:text-brand-700"
          >
            Alle Details und Add-ons ansehen
            <Icon name="chevron-right" size={16} />
          </Link>
        </div>
      </Section>

      {/* 8 — FAQ */}
      <Section id="faq" eyebrow="FAQ" title="Häufige Fragen.">
        <div className="mt-6 divide-y divide-line rounded-card border border-line bg-surface">
          {FAQ.map((item) => (
            <details key={item.q} className="group px-6 py-4">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-medium text-ink-900">
                {item.q}
                <Icon
                  name="plus"
                  size={18}
                  className="text-ink-400 transition-transform group-open:rotate-45"
                />
              </summary>
              <p className="mt-3 text-sm leading-relaxed text-ink-600">
                {item.a}
              </p>
            </details>
          ))}
        </div>
      </Section>

      {/* 9 — Final CTA */}
      <section className="mx-auto max-w-6xl px-5 pb-20">
        <div className="overflow-hidden rounded-card bg-linear-to-br from-brand-600 to-brand-800 px-8 py-14 text-center shadow-lift">
          <h2 className="mx-auto max-w-2xl text-3xl font-semibold tracking-tight text-white sm:text-4xl">
            Erstellen Sie Ihr digitales Büro
          </h2>
          <p className="mx-auto mt-4 max-w-xl text-brand-100">
            Starten Sie kostenlos, wählen Sie Ihre KI-Mitarbeiter und sehen Sie
            Ihr Büro im Office View arbeiten.
          </p>
          <div className="mt-8 flex justify-center">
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

function Section({
  id,
  eyebrow,
  title,
  tinted = false,
  children,
}: {
  id?: string;
  eyebrow: string;
  title: string;
  tinted?: boolean;
  children: React.ReactNode;
}) {
  return (
    <section id={id} className={tinted ? "bg-surface/60" : undefined}>
      <div className="mx-auto max-w-6xl px-5 py-16">
        <p className="text-sm font-semibold uppercase tracking-wide text-brand-600">
          {eyebrow}
        </p>
        <h2 className="mt-2 max-w-3xl text-3xl font-semibold tracking-tight text-ink-900 sm:text-4xl">
          {title}
        </h2>
        <div className="mt-6">{children}</div>
      </div>
    </section>
  );
}

const FAQ = [
  {
    q: "Was ist Digital Office Builder genau?",
    a: "Eine Self-Service-Plattform, auf der Sie ein digitales Büro mit KI-Mitarbeitern aufbauen. Sie wählen Abteilungen und Mitarbeiter, richten Mailbox, Offerten-Vorlagen und Preisregeln ein und sehen alles in einem visuellen Office View.",
  },
  {
    q: "Kann ich kostenlos starten?",
    a: "Ja. Das Free-Paket enthält 1 Büro und 1 KI-Mitarbeiter mit begrenzter Nutzung. Sie können jederzeit auf ein höheres Paket wechseln.",
  },
  {
    q: "Ist die Bezahlung schon aktiv?",
    a: "In dieser Version (v0.1) ist die Zahlung noch nicht live verbunden. Der Free-Weg funktioniert vollständig; bezahlte Pakete sind vorbereitet, aber erst aktiv, wenn die Zahlung konfiguriert ist. Wir zeigen den ehrlichen Status an.",
  },
  {
    q: "Sind Mailbox und E-Mail wirklich verbunden?",
    a: "Noch nicht. Die Einrichtung ist vorbereitet, aber es wird keine echte E-Mail-Verbindung vorgetäuscht. Solange nichts verbunden ist, sehen Sie einen klaren Hinweis.",
  },
  {
    q: "Was ist Ask Office?",
    a: "Ein kontextbezogener Assistent, der Ihr Büro versteht und Fragen beantwortet — auf Deutsch, Türkisch oder Englisch. Ask Office ist ab dem Pro-Paket verfügbar.",
  },
];
