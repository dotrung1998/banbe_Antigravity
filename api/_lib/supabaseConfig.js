import shared from '../../src/data/supabase.json' with { type: 'json' };

// The one source of the public Supabase project URL + anon key is
// src/data/supabase.json. Server env still wins when it is set; the JSON
// fallback keeps every endpoint working on a deployment that only set the
// VITE_* values at build time.
const env = process.env;

export const supabaseUrl = env.SUPABASE_URL || env.VITE_SUPABASE_URL || env.NEXT_PUBLIC_SUPABASE_URL || shared.url;
export const supabaseAnonKey = env.SUPABASE_ANON_KEY || env.VITE_SUPABASE_ANON_KEY || shared.anonKey;
