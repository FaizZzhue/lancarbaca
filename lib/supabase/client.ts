import { createBrowserClient } from "@supabase/ssr";
import { supabaseEnv } from "./env";

/** Klien Supabase untuk komponen klien. Akses data dibatasi RLS per guru. */
export function createClient() {
  const env = supabaseEnv();
  if (!env)
    throw new Error(
      "Supabase belum dikonfigurasi: isi NEXT_PUBLIC_SUPABASE_URL dan NEXT_PUBLIC_SUPABASE_ANON_KEY.",
    );
  return createBrowserClient(env.url, env.anonKey);
}
