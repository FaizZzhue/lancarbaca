import "server-only";
import { createServerClient } from "@supabase/ssr";
import { createClient as createSupabaseClient } from "@supabase/supabase-js";
import { cookies } from "next/headers";
import { supabaseEnv } from "./env";

/**
 * Klien Supabase untuk Server Components, Server Actions, dan Route Handlers,
 * bertindak sebagai guru yang sedang masuk (RLS berlaku). Null bila belum dikonfigurasi.
 */
export async function createClient() {
  const env = supabaseEnv();
  if (!env) return null;
  const cookieStore = await cookies();
  return createServerClient(env.url, env.anonKey, {
    cookies: {
      getAll: () => cookieStore.getAll(),
      setAll: (toSet) => {
        try {
          toSet.forEach(({ name, value, options }) => cookieStore.set(name, value, options));
        } catch {
          // Dipanggil dari Server Component: cookie diperbarui oleh middleware.
        }
      },
    },
  });
}

/**
 * Klien service role. HANYA untuk server. Melewati RLS, jadi dipakai di dua tempat saja:
 * memanggil `simpan_sesi` setelah guru diverifikasi dan skor dihitung ulang, dan membaca
 * laporan orang tua setelah token tautannya terbukti sah.
 */
export function createAdminClient() {
  const env = supabaseEnv();
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!env || !serviceKey) throw new Error("SUPABASE_SERVICE_ROLE_KEY belum dikonfigurasi.");
  return createSupabaseClient(env.url, serviceKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}
