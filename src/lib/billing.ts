/**
 * Billing / payment foundation for Digital Office Builder.
 *
 * v0.1 is intentionally NOT wired to a live Stripe account. This module
 * defines the contract and reports an honest "configured / not configured"
 * state based on environment variables. No real charges are ever made here.
 *
 * Expected environment variables (never commit real values):
 *   - STRIPE_SECRET_KEY                  (server only)
 *   - STRIPE_WEBHOOK_SECRET              (server only)
 *   - NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY (safe to expose to the client)
 *   - STRIPE_PRICE_STARTER
 *   - STRIPE_PRICE_PRO
 *   - STRIPE_PRICE_PREMIUM
 *   - STRIPE_PRICE_BUSINESS
 */

import type { PlanId } from "./pricing";

export type PaidPlanId = Exclude<PlanId, "free">;

/** Maps each paid plan to the env var that should hold its Stripe price id. */
export const STRIPE_PRICE_ENV: Record<PaidPlanId, string> = {
  starter: "STRIPE_PRICE_STARTER",
  pro: "STRIPE_PRICE_PRO",
  premium: "STRIPE_PRICE_PREMIUM",
  business: "STRIPE_PRICE_BUSINESS",
};

/**
 * Client-safe billing status. Only the publishable key is readable on the
 * client, so this is the most we can honestly assert from the browser.
 */
export interface BillingStatus {
  configured: boolean;
  publishableKey: string | null;
}

export function getBillingStatus(): BillingStatus {
  // Next.js inlines NEXT_PUBLIC_* at build time, so this works on the client.
  const publishableKey =
    process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY?.trim() || null;

  return {
    configured: Boolean(publishableKey),
    publishableKey,
  };
}

/**
 * Server-only check that the full Stripe setup exists for a given paid plan:
 * a secret key plus the plan's price id. Used by a future checkout route.
 */
export function isPlanCheckoutReady(plan: PaidPlanId): boolean {
  const hasSecret = Boolean(process.env.STRIPE_SECRET_KEY?.trim());
  const hasPrice = Boolean(process.env[STRIPE_PRICE_ENV[plan]]?.trim());
  return hasSecret && hasPrice;
}

export const NOT_CONFIGURED_MESSAGE =
  "Payment is not configured in this environment yet.";
