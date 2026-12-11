import { createClient } from '@supabase/supabase-js';

const url = import.meta.env.VITE_SUPABASE_URL;
const key = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY;
export const configurationError = 'SkillSwap needs a valid Supabase project URL and publishable key.';

function configuredClient() {
  if (!url || !key) return null;
  try {
    return createClient(url, key);
  } catch {
    return null;
  }
}

export const supabase = configuredClient();

export function requireSupabase() {
  if (!supabase) throw new Error(configurationError);
  return supabase;
}
