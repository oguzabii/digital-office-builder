# Digital Office Builder — Product Direction

## Vision

Digital Office Builder is a self-service platform where a customer builds their
own **digital office** staffed by **AI workers** that handle everyday office
work. The product should feel like *"I am building my own digital office with AI
workers"* — not like a CRM, an admin dashboard, or a technical AI demo.

This is a **brand-new, standalone product**. It is **not** Klarsa, not the old
AI-Verkaufsbüro, and not Clean24 Lead Autopilot. It shares no code with them.

## What the customer does

1. Visits the landing page and understands the idea.
2. Sees pricing and signs up.
3. Chooses a package (or stays on Free).
4. Builds their office in onboarding: office type, company, workers, mailbox,
   offer template, pricing rules.
5. Opens the **Dashboard** (the control room) and the **Office View** (the
   visual office).
6. Customizes the office layout, places furniture, assigns workers to
   departments, and switches between **Edit Mode** and **Live Mode**.

## Design direction

- Premium, clean, understandable. Playful enough for "building an office",
  never childish, never a boring CRM, never overly technical.
- Modern cards, soft shadows, clear spacing, a calm brand palette (indigo /
  violet) with warm neutrals and per-department accent colors.
- **Office View is the wow factor.** The customer should think: *"I can see my
  digital office."*

## Honesty principles (important)

v0.1 is a real, usable foundation — but it never lies about what is connected:

- **Auth** is not live unless Supabase env vars are set. Otherwise inputs are
  stored locally in the browser and clearly labeled as Foundation mode.
- **Payment** is never faked. The Free path works end-to-end; paid plans are
  prepared (Stripe) but env-gated, with an honest "not configured" state.
- **Email / mailbox** is never really connected in v0.1 — the setup is
  prepared, but no mail is sent or read.
- **Ask Office** uses honest local, rule-based responses. No external AI is
  pretended to be connected.

## Tech stack

- Next.js (App Router) + TypeScript + Tailwind CSS v4.
- Client-side state persisted to `localStorage`, with data shapes kept ready for
  a future Supabase backend.
- No unnecessary dependencies.

See [`platform-mvp.md`](./platform-mvp.md) for routes and architecture, and
[`office-view-builder.md`](./office-view-builder.md) for the Office View.
