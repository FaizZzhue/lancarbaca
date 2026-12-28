import { NextResponse, type NextRequest } from "next/server";
import { tujuanAman } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";

/** Tujuan tautan konfirmasi email Supabase: tukar kode menjadi sesi, lalu masuk ke dasbor. */
export async function GET(request: NextRequest) {
  const { searchParams, origin } = request.nextUrl;
  const code = searchParams.get("code");
  const supabase = await createClient();

  if (code && supabase) {
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    if (!error) return NextResponse.redirect(`${origin}${tujuanAman(searchParams.get("lanjut"))}`);
  }
  return NextResponse.redirect(`${origin}/masuk?galat=konfirmasi`);
}
