/**
 * AI provider seam.
 *
 * v0.1.1 does NOT connect any external AI. Ask Office runs on the local,
 * rule-based engine (ask-office.ts). This interface is the single place a real
 * provider would be wired in later — behind a server route that holds the API
 * key. We never read or require a key on the client, and we never pretend a
 * provider is connected.
 *
 * To add a real provider in the future:
 *   1. Implement `AiProvider.generate` in a server route (e.g. /api/ask-office)
 *      that reads its key from a server-only env var.
 *   2. Return a provider instance from `getConfiguredProvider()` when that
 *      route is available.
 *   3. AskOffice will then prefer the provider and fall back to local mode.
 */

import type { AskContext, AskMessage } from "../ask-office";

export interface AiProvider {
  id: string;
  /** Generate a reply given the conversation and the current office context. */
  generate(messages: AskMessage[], context: AskContext): Promise<string>;
}

/** Returns a configured provider, or null when none is connected (v0.1.1). */
export function getConfiguredProvider(): AiProvider | null {
  return null;
}

export function isAiConfigured(): boolean {
  return getConfiguredProvider() !== null;
}

export const AI_LOCAL_NOTE =
  "Lokaler Assistent · keine externe KI verbunden";
