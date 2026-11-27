import { createClient } from "@supabase/supabase-js";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const anon = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

// Browser client — safe to expose (anon key). RLS protects data.
export const supabase = url && anon ? createClient(url, anon) : null;

export function isSupabaseConfigured() {
  return Boolean(url && anon);
}
