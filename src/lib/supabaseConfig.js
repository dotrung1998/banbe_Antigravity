import shared from '../data/supabase.json';

// The one source of the public Supabase project URL + anon key is
// src/data/supabase.json. Vite build env still wins when it is set, so a
// deployment can point the web bundle at another project without a code edit.
const viteEnv = import.meta.env || {};

export const supabaseUrl = viteEnv.VITE_SUPABASE_URL || shared.url;
export const supabaseAnonKey = viteEnv.VITE_SUPABASE_ANON_KEY || shared.anonKey;
