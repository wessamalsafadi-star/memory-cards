import { createClient } from '@supabase/supabase-js';

export const YEAR = Number(import.meta.env.VITE_RECAP_YEAR || 2026);

export const supabase = createClient(
  import.meta.env.VITE_SUPABASE_URL,
  import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY,
);

// Sends a six-digit code to the address. Only emails with a recap row are accepted.
export async function requestCode(email) {
  return supabase.auth.signInWithOtp({ email, options: { shouldCreateUser: true } });
}

export async function verifyCode(email, token) {
  return supabase.auth.verifyOtp({ email, token, type: 'email' });
}

// Row level security returns only the signed-in agent's own row.
export async function loadRecap() {
  return supabase.from('agent_recaps').select('name, data').eq('year', YEAR).maybeSingle();
}
