import { readFileSync } from 'node:fs';

// Test fixtures use the same public anon key as the app; read it from the one
// shared source instead of copying the JWT into each spec.
const shared = JSON.parse(readFileSync(new URL('../src/data/supabase.json', import.meta.url), 'utf8'));

export const SUPABASE_ANON_KEY = shared.anonKey;
