import { createClient } from '@supabase/supabase-js';
import { supabaseUrl, supabaseAnonKey } from './supabaseConfig.js';

// Exported (host-only; the anon key itself is never surfaced anywhere) so the
// diagnostics panel (Verifications.jsx, point 2 of the refund-discoverability
// investigation) can show which Supabase project a session is actually
// talking to, without logging any secret.
export { supabaseUrl };

const authRedirectUrl = import.meta.env.VITE_AUTH_REDIRECT_URL || import.meta.env.VITE_SITE_URL;

export function getAuthRedirectUrl() {
  if (authRedirectUrl) return authRedirectUrl.replace(/\/+$/, '');
  return window.location.origin;
}

// A throwaway auth client for re-checking the signed-in person's current
// password (Account › Security) without touching their real session: no
// persistence, no refresh, its own storage key. Callers must never call
// signOut() on it with the default (global) scope, that would sign the
// person out everywhere.
export function createReauthClient() {
  return createClient(supabaseUrl, supabaseAnonKey, {
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false, storageKey: 'banbe-reauth-throwaway' },
  });
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    persistSession: true,
    autoRefreshToken: true,
    detectSessionInUrl: true,   // picks up access_token from magic-link redirect
  },
});
