/**
 * Ask Office — contextual assistant engine.
 *
 * v0.1 has NO external AI provider connected. These are honest, local,
 * rule-based responses computed from the current office context. The code is
 * structured (single `answer()` entry point + typed context) so a real model
 * can be swapped in later without touching the UI.
 *
 * Language behaviour: detects German / Turkish / English from the user's
 * message and replies in that language. Defaults to German.
 */

import type { PlanId } from "./pricing";

export type Lang = "de" | "tr" | "en";

export interface AskDepartmentInfo {
  id: string;
  nameDe: string;
  name: string;
  workerCount: number;
  unlocked: boolean;
  keywords: string[];
}

export interface AskContext {
  route: string;
  planId: PlanId;
  planName: string;
  hasAskOffice: boolean;
  companyName: string;
  /** German labels of open setup steps. */
  setupGaps: string[];
  workerCount: number;
  departments: AskDepartmentInfo[];
  selectedDepartmentName?: string | null;
}

export interface AskMessage {
  id: string;
  role: "user" | "assistant";
  text: string;
}

type Intent =
  | "greeting"
  | "missing"
  | "department"
  | "workers"
  | "askoffice"
  | "plan"
  | "help";

const TR_CHARS = /[şğıİ]/;
const DE_CHARS = /[äß]/;

const KEYWORDS: Record<Lang, string[]> = {
  tr: [
    "ne",
    "nedir",
    "eksik",
    "nasıl",
    "merhaba",
    "ofis",
    "göster",
    "yap",
    "satış",
    "çalışan",
    "sırada",
    "fiyat",
    "yardım",
    "bu",
  ],
  de: [
    "was",
    "wie",
    "ich",
    "mein",
    "meine",
    "nächste",
    "nächstes",
    "einrichten",
    "müssen",
    "büro",
    "fehlt",
    "verkauf",
    "mitarbeiter",
    "preis",
    "hilfe",
    "und",
  ],
  en: [
    "what",
    "how",
    "my",
    "is",
    "the",
    "doing",
    "next",
    "office",
    "missing",
    "sales",
    "worker",
    "workers",
    "price",
    "help",
    "show",
  ],
};

export function detectLang(text: string): Lang {
  const lower = text.toLowerCase();
  if (TR_CHARS.test(text)) return "tr";

  const score: Record<Lang, number> = { de: 0, tr: 0, en: 0 };
  if (DE_CHARS.test(text)) score.de += 2;

  const words = lower.split(/[^a-zàâäçéèêëîïôöùûüğışç]+/i).filter(Boolean);
  for (const word of words) {
    (Object.keys(KEYWORDS) as Lang[]).forEach((lang) => {
      if (KEYWORDS[lang].includes(word)) score[lang] += 1;
    });
  }

  const best = (Object.entries(score) as Array<[Lang, number]>).sort(
    (a, b) => b[1] - a[1],
  )[0];
  // Default to German when nothing matches (product default language).
  return best[1] > 0 ? best[0] : "de";
}

export function greeting(lang: Lang = "de"): string {
  switch (lang) {
    case "tr":
      return "Merhaba! Ben Ask Office. Dijital ofisinizle ilgili sorularınızı yanıtlarım. Size nasıl yardımcı olabilirim?";
    case "en":
      return "Hi! I'm Ask Office. I can help you understand and set up your digital office. What would you like to know?";
    default:
      return "Hallo! Ich bin Ask Office. Ich helfe Ihnen, Ihr digitales Büro zu verstehen und einzurichten. Womit kann ich helfen?";
  }
}

export function quickSuggestions(lang: Lang = "de"): string[] {
  switch (lang) {
    case "tr":
      return ["Bu ofiste ne eksik?", "Satış bölümü ne yapıyor?", "Sırada ne var?"];
    case "en":
      return [
        "What is missing in my office?",
        "What is my sales department doing?",
        "What should I set up next?",
      ];
    default:
      return [
        "Was fehlt in meinem Büro?",
        "Was macht meine Verkaufsabteilung?",
        "Was muss ich als Nächstes einrichten?",
      ];
  }
}

function detectIntent(text: string, ctx: AskContext): {
  intent: Intent;
  department?: AskDepartmentInfo;
} {
  const lower = ` ${text.toLowerCase()} `;

  const department = ctx.departments.find((d) =>
    d.keywords.some((kw) => lower.includes(kw)),
  );
  if (department) return { intent: "department", department };

  if (/\b(hi|hello|hey|hallo|merhaba|guten tag|selam)\b/.test(lower)) {
    return { intent: "greeting" };
  }
  if (/eksik|fehlt|fehlen|missing|was muss|next|nächste|sırada|set ?up|einrichten|aufsetzen/.test(lower)) {
    return { intent: "missing" };
  }
  if (/ask office/.test(lower)) {
    return { intent: "askoffice" };
  }
  if (/worker|mitarbeiter|çalışan|team|ekip/.test(lower)) {
    return { intent: "workers" };
  }
  if (/price|preis|fiyat|plan|upgrade|paket|package|kosten/.test(lower)) {
    return { intent: "plan" };
  }
  return { intent: "help" };
}

function listGaps(ctx: AskContext, lang: Lang): string {
  if (ctx.setupGaps.length === 0) {
    return {
      de: "Ihr Büro ist vollständig eingerichtet. Es ist nichts offen. 🎉",
      tr: "Ofisiniz tamamen kurulmuş durumda. Eksik bir şey yok. 🎉",
      en: "Your office is fully set up. Nothing is missing. 🎉",
    }[lang];
  }
  const bullets = ctx.setupGaps.map((g) => `• ${g}`).join("\n");
  const head = {
    de: "Diese Schritte sind in Ihrem Büro noch offen:",
    tr: "Ofisinizde şu adımlar hâlâ eksik:",
    en: "These steps are still open in your office:",
  }[lang];
  const foot = {
    de: "Soll ich Sie zum nächsten Schritt führen?",
    tr: "Sizi bir sonraki adıma yönlendireyim mi?",
    en: "Want me to take you to the next step?",
  }[lang];
  return `${head}\n${bullets}\n\n${foot}`;
}

function describeDepartment(d: AskDepartmentInfo, lang: Lang): string {
  if (!d.unlocked) {
    return {
      de: `Die Abteilung „${d.nameDe}“ ist in Ihrem aktuellen Paket noch gesperrt. Mit einem höheren Paket können Sie sie freischalten.`,
      tr: `„${d.nameDe}“ bölümü mevcut paketinizde henüz kilitli. Daha üst bir paketle açabilirsiniz.`,
      en: `The "${d.name}" department is locked on your current plan. Upgrade to unlock it.`,
    }[lang];
  }
  if (d.workerCount === 0) {
    return {
      de: `In „${d.nameDe}“ ist noch kein KI-Mitarbeiter platziert. Sie können im Office View im Edit-Modus einen zuweisen.`,
      tr: `„${d.nameDe}“ bölümünde henüz bir KI çalışanı yok. Office View'da Düzenleme modunda atayabilirsiniz.`,
      en: `No worker is placed in "${d.name}" yet. You can assign one in Office View, in Edit Mode.`,
    }[lang];
  }
  return {
    de: `„${d.nameDe}“ ist aktiv mit ${d.workerCount} KI-Mitarbeiter(n). Sie bearbeiten dort die täglichen Aufgaben. Im Office View sehen Sie den Live-Status.`,
    tr: `„${d.nameDe}“ bölümü ${d.workerCount} KI çalışanı ile aktif. Günlük işleri orada hallediyorlar. Canlı durumu Office View'da görebilirsiniz.`,
    en: `"${d.name}" is active with ${d.workerCount} worker(s) handling daily tasks. See the live status in Office View.`,
  }[lang];
}

export interface AskResult {
  text: string;
  lang: Lang;
}

export function answer(userText: string, ctx: AskContext): AskResult {
  const lang = detectLang(userText);
  const { intent, department } = detectIntent(userText, ctx);

  let text: string;
  switch (intent) {
    case "greeting":
      text = greeting(lang);
      break;
    case "missing":
      text = listGaps(ctx, lang);
      break;
    case "department":
      text = describeDepartment(department!, lang);
      break;
    case "workers":
      text = {
        de: `Sie haben aktuell ${ctx.workerCount} KI-Mitarbeiter in Ihrem Büro. Im Bereich „Workers“ sehen Sie den ganzen Katalog und können weitere hinzufügen (je nach Paket).`,
        tr: `Şu anda ofisinizde ${ctx.workerCount} KI çalışanı var. „Workers“ bölümünde tüm kataloğu görebilir ve paketinize göre yenilerini ekleyebilirsiniz.`,
        en: `You currently have ${ctx.workerCount} workers in your office. Open "Workers" to see the full catalog and add more (depending on your plan).`,
      }[lang];
      break;
    case "askoffice":
      text = ctx.hasAskOffice
        ? {
            de: "Ask Office ist in Ihrem Paket aktiviert. Fragen Sie mich nach offenen Schritten, Abteilungen oder Ihren KI-Mitarbeitern.",
            tr: "Ask Office paketinizde etkin. Bana eksik adımları, bölümleri veya KI çalışanlarınızı sorabilirsiniz.",
            en: "Ask Office is enabled on your plan. Ask me about open steps, departments or your workers.",
          }[lang]
        : {
            de: "Ask Office ist ab dem Pro-Paket verfügbar. In Ihrem aktuellen Paket ist es noch gesperrt.",
            tr: "Ask Office Pro paketinden itibaren kullanılabilir. Mevcut paketinizde henüz kilitli.",
            en: "Ask Office is available from the Pro plan. It is locked on your current plan.",
          }[lang];
      break;
    case "plan":
      text = {
        de: `Sie nutzen aktuell das Paket „${ctx.planName}“. Höhere Pakete schalten mehr KI-Mitarbeiter, Mailboxen, Vorlagen und Abteilungen frei. Die Details finden Sie unter „Preise“.`,
        tr: `Şu anda „${ctx.planName}“ paketini kullanıyorsunuz. Üst paketler daha fazla KI çalışanı, mailbox, şablon ve bölüm açar. Ayrıntılar „Preise“ sayfasında.`,
        en: `You are on the "${ctx.planName}" plan. Higher plans unlock more workers, mailboxes, templates and departments. See "Pricing" for details.`,
      }[lang];
      break;
    default:
      text = {
        de: "Ich bin ein lokaler Assistent für Ihr digitales Büro. Sie können mich z. B. fragen: „Was fehlt in meinem Büro?“, „Was macht meine Verkaufsabteilung?“ oder „Was muss ich als Nächstes einrichten?“.",
        tr: "Dijital ofisiniz için yerel bir asistanım. Örneğin şunları sorabilirsiniz: „Bu ofiste ne eksik?“, „Satış bölümü ne yapıyor?“ veya „Sırada ne var?“.",
        en: 'I\'m a local assistant for your digital office. Try asking: "What is missing in my office?", "What is my sales department doing?", or "What should I set up next?".',
      }[lang];
  }

  return { text, lang };
}
