/**
 * Auth configuration detection for Digital Office Builder.
 *
 * v0.1 ships the full sign-up / login UI flow, but does NOT pretend to create
 * real accounts. If Supabase env vars are present, the code is structured so
 * Supabase Auth can be wired in. If they are absent, the UI shows an honest
 * "foundation / demo" state and persists a local-only session in the browser.
 *
 * Expected environment variables (never commit real values):
 *   - NEXT_PUBLIC_SUPABASE_URL
 *   - NEXT_PUBLIC_SUPABASE_ANON_KEY
 *   - SUPABASE_SERVICE_ROLE_KEY (server only, for future server-side use)
 */

export interface AuthStatus {
  configured: boolean;
  url: string | null;
}

export function getAuthStatus(): AuthStatus {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim() || null;
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim() || null;
  return {
    configured: Boolean(url && anonKey),
    url,
  };
}

export const AUTH_NOT_CONFIGURED_MESSAGE =
  "Auth is not configured in this environment.";

/**
 * Explains what the local-only session means, so we never imply a real,
 * persisted account exists on a backend.
 */
export const LOCAL_SESSION_NOTE =
  "Es ist noch keine echte Anmeldung verbunden. Ihre Eingaben werden nur lokal in diesem Browser gespeichert (Demo-/Foundation-Modus).";
