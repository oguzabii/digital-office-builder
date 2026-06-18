# Pricing & Offer Engine (v0.1.1)

This document covers the business model added in v0.1.1: services, the pricing
rule engine, the offer creation flow and offer templates.

## Services (`src/lib/pricing-rules.ts`)

A **Service** is something the business sells.

```ts
interface Service {
  id; name; category; unit; description; active;
}
```

`unit` is one of `job | hour | room | m2 | item | package | percent`.

## Pricing rules (`src/lib/pricing-rules.ts`)

A **PricingRule** describes how a price is computed. Rules are attached to a
service (`serviceId`) or global (`serviceId: null`, used for add-ons that apply
to any offer).

```ts
interface PricingRule {
  id; serviceId; name; type; unit; amount; currency;
  minAmount?; maxAmount?; condition?; description?; active;
}
```

Rule types:

| Type                   | Role     | Driver    | Example                         |
| ---------------------- | -------- | --------- | ------------------------------- |
| `fixed_price`          | base     | —         | Umzugsreinigung 3.5 Zi = 890    |
| `package_price`        | base     | —         | Monatskurs = 240                |
| `hourly_rate`          | base     | hours     | Werkstatt 120/h                 |
| `room_count`           | base     | rooms     | Reinigung 200/Zimmer            |
| `square_meter`         | base     | area      | 8/m²                            |
| `quantity`             | base     | quantity  | 15/Stück                        |
| `add_on`               | surcharge| —         | Balkon +80                      |
| `percentage_surcharge` | surcharge| —         | Express +15%                    |
| `minimum_price`        | floor    | —         | Mindestens 150                  |
| `custom_note`          | manual   | —         | Ersatzteile (manuell)           |

The full builder lives at **`/pricing-rules`** (add / edit / delete, grouped by
service plus global add-ons). The onboarding pre-creates rules from the chosen
business category.

## Offer computation (`src/lib/offers.ts`)

`computeOffer({ serviceRules, selectedAddOns, inputs })` produces line items and
totals:

1. **Base** — sum of the service's active base rules, evaluated against the
   inputs (hours / rooms / area / quantity).
2. **Flat add-ons** — the service's own `add_on` rules plus any selected global
   `add_on`s.
3. **Percentage surcharges** — applied to (base + flat add-ons).
4. **Custom notes** — manual line items with no auto price.
5. **Minimum price** — raises the total to the floor if needed.

The result feeds the live preview in the offer form and is stored on the
`OfferDraft`.

## Offer creation (`/offers/new`)

The user enters customer info (name, email, phone, address), picks a service,
fills the measurable inputs the service needs (shown dynamically based on the
rule drivers), selects add-ons, a preferred date and notes. The price updates
live. "Offerte erstellen" stores an `OfferDraft` (status `draft`) in state.

**Nothing is sent automatically** — drafts only. PDF/email export is documented
as future work; `OfferDraft` already has the structure a renderer would need.

## Offer templates (`src/lib/offer-templates.ts`)

Instead of an empty box, the user picks a category-appropriate preset
(Reinigung, Garage, Bildung, Beratung, Handwerk, Allgemein) with intro, terms
and footer text they can edit. Managed in onboarding (step 6) and on `/offers`.

## Business categories (`src/lib/business-categories.ts`)

The category-first onboarding starts by asking the business type. Each category
ships preset services, pricing rules and a template preset, so steps 3–6 are
prefilled with realistic data (`instantiateCategory()` generates the objects
with ids).

## What is real vs. foundation

- **Real:** services, the full rule engine, offer computation, offer drafts,
  templates, category presets — all persisted to localStorage.
- **Foundation / future:** PDF rendering, sending offers by email (no
  uncontrolled sending), database persistence, and a real AI provider behind
  Ask Office (`src/lib/ai/provider.ts` is the seam; it returns no provider).
