/**
 * Ask Office — contextual assistant engine.
 *
 * v0.1.1: still honest local-only mode (no external AI provider connected —
 * see ai/provider.ts for the future seam), but smarter: richer context, more
 * intents, and responses that quote specific data from the user's office
 * (service names, missing pricing, worker names, limits) instead of canned text.
 *
 * Language: detects German / Turkish / English and replies in that language.
 * Defaults to German. Actions stay proposal-based — the assistant suggests,
 * the user confirms in the UI.
 */

import type { PlanId } from "./pricing";

export type Lang = "de" | "tr" | "en";

export interface AskDepartmentInfo {
  id: string;
  nameDe: string;
  name: string;
  workerCount: number;
  workerNames: string[];
  unlocked: boolean;
  keywords: string[];
}

export interface AskContext {
  route: string;
  planId: PlanId;
  planName: string;
  hasAskOffice: boolean;
  companyName: string;
  currency: string;
  setupGaps: string[];
  nextActionLabel: string | null;
  workerCount: number;
  workerLimit: number;
  availableWorkerCount: number;
  totalWorkerRoles: number;
  serviceNames: string[];
  ruleCount: number;
  offerCount: number;
  missingPricingServices: string[];
  departments: AskDepartmentInfo[];
}

export interface AskMessage {
  id: string;
  role: "user" | "assistant";
  text: string;
}

type Intent =
  | "greeting"
  | "missing"
  | "pricing_gaps"
  | "pricing_help"
  | "offer_create"
  | "worker_limit"
  | "services"
  | "department"
  | "workers"
  | "askoffice"
  | "plan"
  | "help";

const TR_CHARS = /[şğıİ]/;
const DE_CHARS = /[äß]/;

const KEYWORDS: Record<Lang, string[]> = {
  tr: ["ne", "nedir", "eksik", "nasıl", "merhaba", "ofis", "göster", "yap", "satış", "çalışan", "sırada", "fiyat", "yardım", "bu", "neden", "kim", "teklif", "hazırla", "kural"],
  de: ["was", "wie", "ich", "mein", "meine", "nächste", "nächstes", "einrichten", "müssen", "büro", "fehlt", "verkauf", "mitarbeiter", "preis", "hilfe", "und", "warum", "wer", "offerte", "regel", "welche"],
  en: ["what", "how", "my", "is", "the", "doing", "next", "office", "missing", "sales", "worker", "workers", "price", "help", "show", "why", "who", "offer", "create", "rule"],
};

export function detectLang(text: string): Lang {
  if (TR_CHARS.test(text)) return "tr";
  const lower = text.toLowerCase();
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
  return best[1] > 0 ? best[0] : "de";
}

export function greeting(lang: Lang = "de"): string {
  switch (lang) {
    case "tr":
      return "Merhaba! Ben Ask Office. Ofisinizi, hizmetlerinizi, fiyat kurallarınızı ve tekliflerinizi biliyorum. Nasıl yardımcı olabilirim?";
    case "en":
      return "Hi! I'm Ask Office. I know your office, services, pricing rules and offers. How can I help?";
    default:
      return "Hallo! Ich bin Ask Office. Ich kenne Ihr Büro, Ihre Leistungen, Preisregeln und Offerten. Womit kann ich helfen?";
  }
}

export function quickSuggestions(lang: Lang = "de"): string[] {
  switch (lang) {
    case "tr":
      return ["Bu ofiste ne eksik?", "Hangi fiyat kuralları eksik?", "Bu müşteri için teklif hazırla"];
    case "en":
      return ["What is missing in my office?", "Which pricing rules are missing?", "Create an offer for a customer"];
    default:
      return ["Was fehlt in meinem Büro?", "Welche Preisregeln fehlen?", "Erstelle eine Offerte"];
  }
}

const pick = <T,>(lang: Lang, map: Record<Lang, T>): T => map[lang];

function detectIntent(text: string, ctx: AskContext): Intent {
  const lower = ` ${text.toLowerCase()} `;

  if (/(warum|neden|why).*(mitarbeiter|çalışan|worker|seç)|kaç çalışan|wie viele mitarbeiter|worker limit|nur \d+ mitarbeiter|sadece \d+ çalışan/.test(lower)) {
    return "worker_limit";
  }
  if (/(offerte|offer|teklif|angebot).*(erstell|mach|vorbereit|create|prepare|hazırla|hazirla)|create an offer|erstelle.*offerte|teklif hazırla/.test(lower)) {
    return "offer_create";
  }
  if (/(welche|hangi|which).*(preis|fiyat|pric)|fehlen.*preis|missing.*pric|eksik.*fiyat/.test(lower)) {
    return "pricing_gaps";
  }
  if (/preisregel|pricing rule|fiyat kural|(nasıl|wie|how).*(preis|fiyat|pric|kural|rule)|zimmer|\bm2\b|m²|pro stück|stundensatz/.test(lower)) {
    return "pricing_help";
  }

  const department = ctx.departments.find((d) =>
    d.keywords.some((kw) => lower.includes(kw)),
  );
  if (department) return "department";

  if (/\b(hi|hello|hey|hallo|merhaba|guten tag|selam)\b/.test(lower)) return "greeting";
  if (/eksik|fehlt|fehlen|missing|was muss|next|nächste|sırada|set ?up|einrichten|aufsetzen/.test(lower)) return "missing";
  if (/leistung|dienst|service|hizmet|was biete|ne satıyor|ürün/.test(lower)) return "services";
  if (/ask office/.test(lower)) return "askoffice";
  if (/worker|mitarbeiter|çalışan|team|ekip|personal/.test(lower)) return "workers";
  if (/price|preis|fiyat|plan|upgrade|paket|package|kosten/.test(lower)) return "plan";
  return "help";
}

function list(items: string[], max = 6): string {
  const shown = items.slice(0, max).map((i) => `• ${i}`).join("\n");
  const more = items.length > max ? `\n… (+${items.length - max})` : "";
  return shown + more;
}

export interface AskResult {
  text: string;
  lang: Lang;
}

export function answer(userText: string, ctx: AskContext): AskResult {
  const lang = detectLang(userText);
  const intent = detectIntent(userText, ctx);
  const department = ctx.departments.find((d) =>
    d.keywords.some((kw) => ` ${userText.toLowerCase()} `.includes(kw)),
  );

  let text: string;
  switch (intent) {
    case "greeting":
      text = greeting(lang);
      break;

    case "missing":
      if (ctx.setupGaps.length === 0) {
        text = pick(lang, {
          de: "Ihr Büro ist vollständig eingerichtet — nichts mehr offen. 🎉",
          tr: "Ofisiniz tamamen kurulmuş, eksik bir şey yok. 🎉",
          en: "Your office is fully set up — nothing open. 🎉",
        });
      } else {
        const head = pick(lang, {
          de: "Diese Schritte sind noch offen:",
          tr: "Şu adımlar hâlâ eksik:",
          en: "These steps are still open:",
        });
        const foot = ctx.nextActionLabel
          ? pick(lang, {
              de: `\n\nAm besten zuerst: „${ctx.nextActionLabel}".`,
              tr: `\n\nÖnce şunu yapın: „${ctx.nextActionLabel}".`,
              en: `\n\nStart with: "${ctx.nextActionLabel}".`,
            })
          : "";
        text = `${head}\n${list(ctx.setupGaps)}${foot}`;
      }
      break;

    case "pricing_gaps":
      if (ctx.serviceNames.length === 0) {
        text = pick(lang, {
          de: "Sie haben noch keine Leistungen definiert. Legen Sie im Onboarding zuerst Ihre Leistungen an — danach können wir Preisregeln ergänzen.",
          tr: "Henüz hizmet tanımlamadınız. Önce onboarding'de hizmetlerinizi ekleyin, sonra fiyat kuralları ekleyebiliriz.",
          en: "You have no services yet. Add your services in onboarding first, then we can add pricing rules.",
        });
      } else if (ctx.missingPricingServices.length === 0) {
        text = pick(lang, {
          de: "Alle Ihre Leistungen haben einen Grundpreis. 👍",
          tr: "Tüm hizmetlerinizin bir temel fiyatı var. 👍",
          en: "All your services have a base price. 👍",
        });
      } else {
        const head = pick(lang, {
          de: "Für diese Leistungen fehlt noch ein Grundpreis:",
          tr: "Şu hizmetler için temel fiyat eksik:",
          en: "These services still need a base price:",
        });
        text = `${head}\n${list(ctx.missingPricingServices)}`;
      }
      break;

    case "pricing_help":
      text = pick(lang, {
        de: 'So fügen Sie eine Preisregel hinzu: öffnen Sie „Preisregeln", wählen Sie die Leistung und „Regel". Für Zimmer nehmen Sie „Pro Zimmer", für Fläche „Pro m²", für Zeit „Stundensatz" oder für ein festes Paket „Fixpreis". Beispiel: 3.5-Zimmer-Reinigung als Fixpreis 890, plus Add-ons wie Balkon (+80). Soll ich Sie zu den Preisregeln führen?',
        tr: '"Preisregeln" (Fiyat kuralları) sayfasını açın, hizmeti seçin ve "Regel" ekleyin. Oda için "Pro Zimmer", alan için "Pro m²", süre için "Stundensatz", sabit paket için "Fixpreis" seçin. Örnek: 3.5 odalı temizlik = Fixpreis 890, üstüne Balkon (+80) gibi add-on. Sizi fiyat kurallarına götüreyim mi?',
        en: 'To add a pricing rule: open "Pricing Rules", pick the service and add a rule. Use "Per room" for rooms, "Per m²" for area, "Hourly rate" for time, or "Fixed price" for a package. Example: a 3.5-room cleaning as a fixed price of 890, plus add-ons like Balcony (+80). Want me to take you to Pricing Rules?',
      });
      break;

    case "offer_create":
      if (ctx.missingPricingServices.length === ctx.serviceNames.length && ctx.serviceNames.length > 0) {
        text = pick(lang, {
          de: "Ich kann eine Offerte vorbereiten — es fehlen aber noch Preisregeln. Legen Sie zuerst Grundpreise an, dann rechne ich die Offerte automatisch.",
          tr: "Teklif hazırlayabilirim ama fiyat kuralları eksik. Önce temel fiyatları ekleyin, sonra teklifi otomatik hesaplarım.",
          en: "I can prepare an offer, but pricing rules are missing. Add base prices first, then I'll compute the offer automatically.",
        });
      } else {
        text = pick(lang, {
          de: 'Gerne. Öffnen Sie „Offerten → Neue Offerte", geben Sie die Kundendaten und die Leistung ein — den Preis berechne ich aus Ihren Regeln. Ich schlage vor und Sie bestätigen. Soll ich Sie dorthin führen?',
          tr: '"Offerten → Neue Offerte" (Yeni teklif) sayfasını açın, müşteri bilgilerini ve hizmeti girin — fiyatı kurallarınızdan hesaplarım. Ben öneririm, siz onaylarsınız. Sizi oraya götüreyim mi?',
          en: 'Sure. Open "Offers → New offer", enter the customer and service — I compute the price from your rules. I propose, you confirm. Want me to take you there?',
        });
      }
      break;

    case "worker_limit":
      text = pick(lang, {
        de: `Der Katalog enthält ${ctx.totalWorkerRoles} Rollen. Wie viele Sie wählen dürfen, hängt vom Paket ab — in Ihrem ${ctx.planName}-Paket sind es ${ctx.workerLimit} Plätze, und ${ctx.availableWorkerCount} Rollen sind freigeschaltet. Aktuell haben Sie ${ctx.workerCount} platziert. Mit Business sind es bis zu 30.`,
        tr: `Katalogda ${ctx.totalWorkerRoles} rol var. Kaç tane seçebileceğiniz pakete bağlı — ${ctx.planName} paketinizde ${ctx.workerLimit} kontenjan var ve ${ctx.availableWorkerCount} rol açık. Şu an ${ctx.workerCount} tanesini yerleştirdiniz. Business ile 30'a kadar çıkar.`,
        en: `The catalog has ${ctx.totalWorkerRoles} roles. How many you can pick depends on the plan — your ${ctx.planName} plan has ${ctx.workerLimit} seats and ${ctx.availableWorkerCount} roles unlocked. You currently placed ${ctx.workerCount}. Business allows up to 30.`,
      });
      break;

    case "services":
      text = ctx.serviceNames.length === 0
        ? pick(lang, {
            de: "Sie haben noch keine Leistungen angelegt. Definieren Sie im Onboarding, was Sie anbieten.",
            tr: "Henüz hizmet eklemediniz. Onboarding'de ne sunduğunuzu tanımlayın.",
            en: "You have no services yet. Define what you offer in onboarding.",
          })
        : `${pick(lang, { de: "Ihre Leistungen:", tr: "Hizmetleriniz:", en: "Your services:" })}\n${list(ctx.serviceNames)}`;
      break;

    case "department":
      if (department) {
        if (!department.unlocked) {
          text = pick(lang, {
            de: `Die Abteilung „${department.nameDe}" ist in Ihrem Paket noch gesperrt.`,
            tr: `„${department.nameDe}" bölümü paketinizde henüz kilitli.`,
            en: `The "${department.name}" department is locked on your plan.`,
          });
        } else if (department.workerCount === 0) {
          text = pick(lang, {
            de: `In „${department.nameDe}" ist noch niemand platziert. Im Office View (Edit-Modus) können Sie Mitarbeiter zuweisen.`,
            tr: `„${department.nameDe}" bölümünde henüz kimse yok. Office View (Düzenleme modu) ile çalışan atayabilirsiniz.`,
            en: `Nobody is placed in "${department.name}" yet. Assign workers in Office View (Edit Mode).`,
          });
        } else {
          const who = list(department.workerNames, 8);
          text = pick(lang, {
            de: `In „${department.nameDe}" arbeiten ${department.workerCount}:\n${who}`,
            tr: `„${department.nameDe}" bölümünde ${department.workerCount} kişi çalışıyor:\n${who}`,
            en: `"${department.name}" has ${department.workerCount} working:\n${who}`,
          });
        }
      } else {
        text = greeting(lang);
      }
      break;

    case "workers":
      text = pick(lang, {
        de: `Sie haben ${ctx.workerCount} von ${ctx.workerLimit} möglichen KI-Mitarbeitern platziert (${ctx.availableWorkerCount} Rollen freigeschaltet). Im Bereich „Mitarbeiter" können Sie weitere hinzufügen.`,
        tr: `${ctx.workerLimit} kontenjandan ${ctx.workerCount} KI çalışanı yerleştirdiniz (${ctx.availableWorkerCount} rol açık). „Mitarbeiter" bölümünden yenilerini ekleyebilirsiniz.`,
        en: `You placed ${ctx.workerCount} of ${ctx.workerLimit} possible workers (${ctx.availableWorkerCount} roles unlocked). Add more under "Workers".`,
      });
      break;

    case "askoffice":
      text = ctx.hasAskOffice
        ? pick(lang, {
            de: "Ask Office ist aktiv. Fragen Sie mich nach offenen Schritten, Preisregeln, Abteilungen oder Offerten.",
            tr: "Ask Office aktif. Bana eksik adımları, fiyat kurallarını, bölümleri veya teklifleri sorabilirsiniz.",
            en: "Ask Office is active. Ask me about open steps, pricing rules, departments or offers.",
          })
        : pick(lang, {
            de: "Ask Office ist ab dem Pro-Paket verfügbar.",
            tr: "Ask Office Pro paketinden itibaren kullanılabilir.",
            en: "Ask Office is available from the Pro plan.",
          });
      break;

    case "plan":
      text = pick(lang, {
        de: `Sie nutzen das ${ctx.planName}-Paket. Höhere Pakete schalten mehr Mitarbeiter, Vorlagen und Abteilungen frei. Details unter „Preise".`,
        tr: `${ctx.planName} paketini kullanıyorsunuz. Üst paketler daha fazla çalışan, şablon ve bölüm açar. Ayrıntılar „Preise" sayfasında.`,
        en: `You're on the ${ctx.planName} plan. Higher plans unlock more workers, templates and departments. See "Pricing".`,
      });
      break;

    default:
      text = pick(lang, {
        de: 'Ich bin ein lokaler Assistent für Ihr digitales Büro. Fragen Sie z. B.: „Was fehlt in meinem Büro?", „Welche Preisregeln fehlen?", „Erstelle eine Offerte" oder „Wer arbeitet im Verkauf?".',
        tr: 'Dijital ofisiniz için yerel bir asistanım. Örneğin: „Bu ofiste ne eksik?", „Hangi fiyat kuralları eksik?", „Teklif hazırla" veya „Satışta kim çalışıyor?".',
        en: 'I\'m a local assistant for your digital office. Try: "What is missing?", "Which pricing rules are missing?", "Create an offer" or "Who works in sales?".',
      });
  }

  return { text, lang };
}
