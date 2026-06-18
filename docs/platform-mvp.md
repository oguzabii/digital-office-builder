# Platform MVP — Architecture & Routes

## v0.1.1 — Product Reality Fix (summary)

Feedback-driven changes on top of the v0.1 foundation:

- **Office View** now renders a tiled floor with room-like zones and worker
  desks (status rings/glow) — less "UI grid", more office.
- **Worker catalog expanded to 30 roles** so the Business plan's 30 seats can be
  filled. Availability tiers give 1 / 3 / 7 / 15 / 30 across Free→Business.
  (Worker-type vs. worker-instance split is documented as future work.)
- **Category-first onboarding**: business type → basics → services → pricing
  model → add-ons → offer template → activate. Presets prefill realistic data.
- **Real pricing-rule engine** (`/pricing-rules`): services + typed rules
  (fixed/hourly/room/m²/quantity/add-on/percentage/minimum/package/note).
- **Offer creation** (`/offers/new`) from customer info, priced live from rules.
- **Offer templates** are preset-based (no empty box).
- **Ask Office** is smarter: richer context, more intents, data-specific
  answers, still honest local mode with an AI-provider seam.

State `version` bumped to 2 (old localStorage resets cleanly).

## Directory structure

```
src/
  app/
    layout.tsx                  Root layout + OfficeStateProvider + metadata
    globals.css                 Tailwind v4 theme tokens + design system
    (marketing)/                Public marketing pages (shared header/footer)
      layout.tsx
      page.tsx                  /            Landing page (9 sections)
      pricing/page.tsx          /pricing     Full pricing + add-ons
    (flow)/                     Sign-up / onboarding flow (minimal shell)
      layout.tsx
      signup/page.tsx           /signup
      login/page.tsx            /login
      select-plan/page.tsx      /select-plan
      onboarding/page.tsx       /onboarding  7-step office builder
    (app)/                      Authenticated app (sidebar shell + Ask Office)
      layout.tsx
      dashboard/page.tsx        /dashboard
      office/page.tsx           /office      Visual Office View + builder
      workers/page.tsx          /workers
      mailbox/page.tsx          /mailbox
      offers/page.tsx           /offers       Template + draft list
      offers/new/page.tsx       /offers/new   Offer creation from customer info
      pricing-rules/page.tsx    /pricing-rules
      settings/page.tsx         /settings
  components/
    ui/                         Button, Card, Badge, Icon, Logo, Field, Notice
    marketing/                  Header, Footer, PricingTable, LandingOfficePreview
    app-shell/                  AppShell, PageHeader, nav config
    office/                     OfficeView (rooms, desks, items, builder, panels)
    ask-office/                 AskOffice assistant panel
    providers/                  OfficeStateProvider (client state + persistence)
  lib/
    pricing.ts                  Plans, limits, add-ons, plan ranking (source of truth)
    billing.ts                  Stripe foundation + honest configured-state
    auth.ts                     Supabase config detection + honest messaging
    workers.ts                  30-role worker catalog + status model
    departments.ts              Department/room model + accent classes
    office-layout.ts            Furniture/decor item types + default floor
    office-state.ts             Central state (v2): company, services, rules, offers
    pricing-rules.ts            Service + PricingRule types + rule engine
    offers.ts                   OfferDraft + computeOffer engine
    offer-templates.ts          Category-based offer template presets
    business-categories.ts      Category-first presets (services/rules/template)
    ask-office.ts               Local multilingual assistant engine
    ai/provider.ts              AI provider seam (returns no provider in v0.1.1)
    cn.ts                       className helper
```

## Routes summary

| Route            | Group         | Purpose                                            |
| ---------------- | ------------- | -------------------------------------------------- |
| `/`              | marketing     | Landing page                                       |
| `/pricing`       | marketing     | Pricing + add-ons                                  |
| `/signup`        | flow          | Create account (name/email/password/company)       |
| `/login`         | flow          | Login                                              |
| `/select-plan`   | flow          | Choose package; Free → onboarding, paid → honest   |
| `/onboarding`    | flow          | 7-step category-first office builder               |
| `/dashboard`     | app           | Control room: progress, tasks, approvals, activity |
| `/office`        | app           | Visual Office View (Live/Edit)                     |
| `/workers`       | app           | 30-role catalog grouped by department              |
| `/mailbox`       | app           | Mailbox configuration (honest, not live)           |
| `/offers`        | app           | Offer template + draft list                        |
| `/offers/new`    | app           | Create an offer from customer info (priced live)   |
| `/pricing-rules` | app           | Pricing rule builder (per service + add-ons)       |
| `/settings`      | app           | Account, plan, connections, reset                  |

## Pricing model (`src/lib/pricing.ts`)

Single source of truth. Plans: **Free (0)**, **Starter (19)**, **Pro (49)**,
**Premium (99)**, **Business (199)** — all CHF/month. Each plan defines limits
(`offices`, `workers`, `mailboxes`, `templates`), a pricing-rules tier
(`none`/`basic`/`advanced`) and an Ask Office tier. Add-ons: extra worker (5),
extra mailbox (5), extra template (5), extra office (19), 1,000 AI tasks (9).
Components never hardcode prices — they import from here.

## State & persistence

- `OfficeStateProvider` (client, mounted in the root layout) holds the persisted
  `OfficeState` plus ephemeral view state (`mode`, `selectedDepartmentId`).
- State persists to `localStorage` (`dob:office-state:v2`) and is loaded after
  mount to avoid hydration mismatches. The v2 shape adds `company`
  (category/region/language/currency), `services`, `pricingRules` (array),
  `offers` and an `offerTemplate`.
- `office-state.ts` is pure (no React) and exposes selectors used across the
  dashboard, office view and Ask Office (`setupSteps`, `setupProgress`,
  `setupGaps`, `nextAction`, `selectedWorkers`, `workersInDepartment`,
  `activeServices`, …).
- Shapes are flat and serializable so a Supabase backend can mirror them later.

## Auth / payment / email status

| Capability | Real now?            | How it stays honest                              |
| ---------- | -------------------- | ------------------------------------------------ |
| Auth       | No (env-gated)       | `getAuthStatus()`; local-only session, labeled   |
| Payment    | No (env-gated)       | `getBillingStatus()`; Free works, paid is honest |
| Email      | No                   | Mailbox config stored locally, clearly not live  |
| Ask Office | Local engine only    | Labeled "local assistant · no external AI"       |

## What is real now vs. future work

**Real now:** all routes and UI; pricing config; plan-gated worker/department
locks; full onboarding writing to persisted state; dashboard derived from state;
visual Office View with Live/Edit, furniture drag, worker assignment, saved
layout; multilingual local Ask Office; honest connection states.

**Future work:** Supabase auth + persistence; real Stripe Checkout + webhooks;
real mailbox/IMAP connection; real PDF generation; a real AI provider behind Ask
Office; multi-office support for Business.

## Verification

```
npm run lint
npm run build
```
