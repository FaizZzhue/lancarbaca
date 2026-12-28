import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { butuhMasuk, khususTamu } from "@/lib/auth";
import { BERANDA_APLIKASI } from "@/constants/auth";
import { supabaseEnv } from "./env";

/**
 * Segarkan sesi Supabase di setiap permintaan, lalu lindungi rute:
 * tamu yang membuka rute guru diarahkan ke /masuk; guru yang sudah masuk
 * tidak perlu melihat /masuk atau /daftar lagi.
 */
export async function updateSession(request: NextRequest) {
  let response = NextResponse.next({ request });
  const env = supabaseEnv();
  if (!env) return response;

  const supabase = createServerClient(env.url, env.anonKey, {
    cookies: {
      getAll: () => request.cookies.getAll(),
      setAll: (toSet) => {
        toSet.forEach(({ name, value }) => request.cookies.set(name, value));
        response = NextResponse.next({ request });
        toSet.forEach(({ name, value, options }) => response.cookies.set(name, value, options));
      },
    },
  });
  // Jangan menyisipkan kode di antara createServerClient dan getUser().
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const { pathname, search } = request.nextUrl;
  const alihkan = (tujuan: string) => {
    const url = request.nextUrl.clone();
    const [path, query] = tujuan.split("?");
    url.pathname = path;
    url.search = query ? `?${query}` : "";
    const r = NextResponse.redirect(url);
    // Bawa cookie sesi yang mungkin baru disegarkan.
    response.cookies.getAll().forEach((c) => r.cookies.set(c));
    return r;
  };

  if (!user && butuhMasuk(pathname)) {
    return alihkan(`/masuk?lanjut=${encodeURIComponent(pathname + search)}`);
  }
  if (user && khususTamu(pathname)) {
    return alihkan(BERANDA_APLIKASI);
  }
  return response;
}
