# Platform MVP (v0.1) — Architecture & Routes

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
      offers/page.tsx           /offers
      pricing-rules/page.tsx    /pricing-rules
      settings/page.tsx         /settings
  components/
    ui/                         Button, Card, Badge, Icon, Logo, Field, Notice
    marketing/                  Header, Footer, PricingTable, LandingOfficePreview
    app-shell/                  AppShell, PageHeader, nav config
    office/                     OfficeView (zones, items, builder, panels)
    ask-office/                 AskOffice assistant panel
    providers/                  OfficeStateProvider (client state + persistence)
  lib/
    pricing.ts                  Plans, limits, add-ons, plan ranking (source of truth)
    billing.ts                  Stripe foundation + honest configured-state
    auth.ts                     Supabase config detection + honest messaging
    workers.ts                  Digital worker catalog + status model
    departments.ts              Department/room model + accent classes
    office-layout.ts            Furniture/decor item types + default floor
    office-state.ts             Central state shape, persistence, selectors
    ask-office.ts               Local multilingual assistant engine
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
| `/onboarding`    | flow          | 7-step office builder                              |
| `/dashboard`     | app           | Control room: progress, tasks, approvals, activity |
| `/office`        | app           | Visual Office View (Live/Edit)                     |
| `/workers`       | app           | Worker catalog (add/remove per plan)               |
| `/mailbox`       | app           | Mailbox configuration (honest, not live)           |
| `/offers`        | app           | Offer/PDF template + preview                        |
| `/pricing-rules` | app           | Pricing rules + example calculation                |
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
- State persists to `localStorage` (`dob:office-state:v1`) and is loaded after
  mount to avoid hydration mismatches.
- `office-state.ts` is pure (no React) and exposes selectors used across the
  dashboard, office view and Ask Office (`setupSteps`, `setupProgress`,
  `setupGaps`, `selectedWorkers`, `workersInDepartment`, …).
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
