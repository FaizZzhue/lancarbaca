import "server-only";
import type { Buku } from "@/lib/buku";
import { createClient } from "@/lib/supabase/server";

/** Koleksi buku dan status admin guru yang sedang masuk. */
export async function ambilKoleksi(): Promise<{ buku: Buku[]; admin: boolean }> {
  const supabase = await createClient();
  if (!supabase) return { buku: [], admin: false };
  const [koleksi, guru] = await Promise.all([
    supabase
      .from("koleksi_buku")
      .select(
        "id, judul, penulis, jenjang_min, jenjang_maks, bahasa, sumber, tautan_baca, sampul_url, lisensi, deskripsi_singkat",
      )
      .order("jenjang_min")
      .order("judul"),
    supabase.from("guru").select("is_admin").maybeSingle(),
  ]);
  if (koleksi.error) throw new Error(koleksi.error.message);
  return { buku: (koleksi.data ?? []) as Buku[], admin: guru.data?.is_admin === true };
}
