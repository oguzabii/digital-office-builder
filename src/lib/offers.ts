/**
 * Offer drafts and the offer computation engine.
 *
 * An offer is built from a customer + a chosen service + measurable inputs
 * (hours / rooms / m² / quantity) + selected add-ons. The price is computed
 * from the service's pricing rules and global add-ons.
 *
 * Pure module. No PDF generation yet — `OfferDraft` is the structure a future
 * HTML/PDF renderer (and email sender) would consume.
 */

import {
  type PricingRule,
  type Service,
  ruleTypeMeta,
} from "./pricing-rules";

export interface OfferInputs {
  hours?: number;
  rooms?: number;
  area?: number;
  quantity?: number;
}

export interface OfferCustomer {
  name: string;
  email: string;
  phone: string;
  address: string;
}

export interface OfferLineItem {
  id: string;
  label: string;
  detail?: string;
  amount: number;
}

export interface OfferTotals {
  lineItems: OfferLineItem[];
  subtotal: number;
  surcharge: number;
  total: number;
}

export interface OfferDraft extends OfferTotals {
  id: string;
  createdAt: string;
  customer: OfferCustomer;
  serviceId: string;
  serviceName: string;
  inputs: OfferInputs;
  addOnIds: string[];
  preferredDate: string;
  notes: string;
  currency: string;
  status: "draft";
}

function round2(n: number): number {
  return Math.round(n * 100) / 100;
}

let lineCounter = 0;
function lineId(): string {
  lineCounter += 1;
  return `li-${lineCounter}`;
}

function evaluateBase(rule: PricingRule, inputs: OfferInputs): {
  amount: number;
  detail?: string;
} {
  switch (rule.type) {
    case "fixed_price":
    case "package_price":
      return { amount: rule.amount };
    case "hourly_rate": {
      const h = inputs.hours ?? 0;
      return { amount: rule.amount * h, detail: `${h} × ${rule.amount}` };
    }
    case "room_count": {
      const r = inputs.rooms ?? 0;
      return { amount: rule.amount * r, detail: `${r} Zimmer × ${rule.amount}` };
    }
    case "square_meter": {
      const a = inputs.area ?? 0;
      return { amount: rule.amount * a, detail: `${a} m² × ${rule.amount}` };
    }
    case "quantity": {
      const q = inputs.quantity ?? 0;
      return { amount: rule.amount * q, detail: `${q} × ${rule.amount}` };
    }
    default:
      return { amount: 0 };
  }
}

export function computeOffer(opts: {
  serviceRules: PricingRule[];
  selectedAddOns: PricingRule[];
  inputs: OfferInputs;
}): OfferTotals {
  const { serviceRules, selectedAddOns, inputs } = opts;
  const active = serviceRules.filter((r) => r.active);
  const lineItems: OfferLineItem[] = [];

  // 1) Base price rules
  let subtotal = 0;
  for (const rule of active.filter((r) => ruleTypeMeta(r.type).isBase)) {
    const { amount, detail } = evaluateBase(rule, inputs);
    lineItems.push({ id: lineId(), label: rule.name, detail, amount: round2(amount) });
    subtotal += amount;
  }

  // 2) Flat add-ons (service-attached + selected global)
  let surcharge = 0;
  const flats = [
    ...active.filter((r) => r.type === "add_on"),
    ...selectedAddOns.filter((r) => r.type === "add_on"),
  ];
  for (const rule of flats) {
    lineItems.push({ id: lineId(), label: rule.name, amount: round2(rule.amount) });
    surcharge += rule.amount;
  }

  // 3) Percentage surcharges (applied to base + flat add-ons)
  const baseForPct = subtotal + surcharge;
  const pcts = [
    ...active.filter((r) => r.type === "percentage_surcharge"),
    ...selectedAddOns.filter((r) => r.type === "percentage_surcharge"),
  ];
  for (const rule of pcts) {
    const amt = (baseForPct * rule.amount) / 100;
    lineItems.push({
      id: lineId(),
      label: `${rule.name} (${rule.amount}%)`,
      amount: round2(amt),
    });
    surcharge += amt;
  }

  // 4) Custom / manual notes (no auto price)
  const notes = [
    ...active.filter((r) => r.type === "custom_note"),
    ...selectedAddOns.filter((r) => r.type === "custom_note"),
  ];
  for (const rule of notes) {
    lineItems.push({
      id: lineId(),
      label: rule.name,
      detail: "manuell",
      amount: 0,
    });
  }

  let total = subtotal + surcharge;

  // 5) Minimum price floor
  const minRule = active.find((r) => r.type === "minimum_price");
  if (minRule && total < minRule.amount) {
    const diff = minRule.amount - total;
    lineItems.push({
      id: lineId(),
      label: "Mindestpreis-Anpassung",
      amount: round2(diff),
    });
    surcharge += diff;
    total = minRule.amount;
  }

  return {
    lineItems,
    subtotal: round2(subtotal),
    surcharge: round2(surcharge),
    total: round2(total),
  };
}

let offerCounter = 0;

export function makeOffer(input: {
  customer: OfferCustomer;
  service: Service;
  inputs: OfferInputs;
  addOnIds: string[];
  preferredDate: string;
  notes: string;
  currency: string;
  totals: OfferTotals;
  createdAt: string;
}): OfferDraft {
  offerCounter += 1;
  return {
    id: `offer-${Date.now().toString(36)}-${offerCounter}`,
    createdAt: input.createdAt,
    customer: input.customer,
    serviceId: input.service.id,
    serviceName: input.service.name,
    inputs: input.inputs,
    addOnIds: input.addOnIds,
    preferredDate: input.preferredDate,
    notes: input.notes,
    currency: input.currency,
    status: "draft",
    ...input.totals,
  };
}
