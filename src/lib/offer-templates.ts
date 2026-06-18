/**
 * Offer template presets. Instead of asking the user to invent template text
 * from an empty box, we suggest a category-appropriate template they can edit.
 */

export interface OfferTemplate {
  presetId: string;
  intro: string;
  terms: string;
  footer: string;
  configured: boolean;
}

export interface OfferTemplatePreset {
  id: string;
  label: string;
  glyph: string;
  intro: string;
  terms: string;
  footer: string;
}

export const TEMPLATE_PRESETS: OfferTemplatePreset[] = [
  {
    id: "cleaning",
    label: "Reinigung",
    glyph: "🧽",
    intro:
      "Vielen Dank für Ihre Anfrage. Gerne unterbreiten wir Ihnen folgendes Angebot für die gewünschten Reinigungsleistungen.",
    terms:
      "Preise inkl. Material und Anfahrt im angegebenen Gebiet. Termin nach Absprache. Zahlung innert 14 Tagen nach Ausführung.",
    footer: "Wir freuen uns auf Ihren Auftrag.",
  },
  {
    id: "garage",
    label: "Garage / Autoservice",
    glyph: "🔧",
    intro:
      "Besten Dank für Ihr Vertrauen. Nachfolgend finden Sie unser Angebot für die gewünschten Service-Arbeiten an Ihrem Fahrzeug.",
    terms:
      "Ersatzteile werden nach Aufwand verrechnet. Kostenvoranschlag unverbindlich. Zahlung bei Abholung.",
    footer: "Bei Fragen stehen wir Ihnen gerne zur Verfügung.",
  },
  {
    id: "education",
    label: "Bildung / Kurse",
    glyph: "🎓",
    intro:
      "Schön, dass Sie sich für unser Angebot interessieren. Hier finden Sie die Konditionen für die gewünschten Kurse bzw. Lektionen.",
    terms:
      "Anmeldung verbindlich nach Bestätigung. Kursgebühren zahlbar vor Kursbeginn. Absagen bis 48h vorher kostenlos.",
    footer: "Wir freuen uns, Sie begrüssen zu dürfen.",
  },
  {
    id: "consulting",
    label: "Beratung",
    glyph: "💡",
    intro:
      "Vielen Dank für das Gespräch. Gerne fassen wir unser Angebot für die besprochene Zusammenarbeit zusammen.",
    terms:
      "Aufwand nach effektivem Zeitaufwand bzw. vereinbartem Paket. Reisezeit wird separat ausgewiesen. Zahlung innert 30 Tagen.",
    footer: "Wir freuen uns auf die Zusammenarbeit.",
  },
  {
    id: "handwerk",
    label: "Handwerk / Trades",
    glyph: "🛠️",
    intro:
      "Besten Dank für Ihre Anfrage. Nachstehend unser Angebot für die gewünschten Arbeiten.",
    terms:
      "Material nach Aufwand. Preise zzgl. allfälliger MwSt. Ausführung nach Terminvereinbarung. Zahlung innert 30 Tagen.",
    footer: "Wir freuen uns auf Ihren Auftrag.",
  },
  {
    id: "custom",
    label: "Allgemein",
    glyph: "📄",
    intro:
      "Vielen Dank für Ihre Anfrage. Gerne unterbreiten wir Ihnen folgendes Angebot.",
    terms: "Preise verstehen sich gemäss Vereinbarung. Zahlung innert 30 Tagen.",
    footer: "Wir freuen uns auf Ihren Auftrag.",
  },
];

const PRESET_INDEX: Record<string, OfferTemplatePreset> = Object.fromEntries(
  TEMPLATE_PRESETS.map((p) => [p.id, p]),
);

export function getTemplatePreset(
  presetId: string,
): OfferTemplatePreset | undefined {
  return PRESET_INDEX[presetId];
}

export function templateFromPreset(presetId: string): OfferTemplate {
  const preset = PRESET_INDEX[presetId] ?? PRESET_INDEX.custom;
  return {
    presetId: preset.id,
    intro: preset.intro,
    terms: preset.terms,
    footer: preset.footer,
    configured: false,
  };
}

export function emptyTemplate(): OfferTemplate {
  return { presetId: "", intro: "", terms: "", footer: "", configured: false };
}
