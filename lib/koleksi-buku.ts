import "server-only";
import type { Buku } from "@/types/domain";
import { createClient } from "@/lib/supabase/server";

/** Koleksi Pojok Baca, terbuka juga untuk pengunjung tanpa akun. */
export async function ambilBuku(): Promise<Buku[]> {
  const supabase = await createClient();
  if (!supabase) return [];
  const { data, error } = await supabase
    .from("koleksi_buku")
    .select(
      "id, judul, penulis, jenjang_min, jenjang_maks, bahasa, sumber, tautan_baca, sampul_url, lisensi, deskripsi_singkat",
    )
    .order("jenjang_min")
    .order("judul");
  if (error) throw new Error(error.message);
  return (data ?? []) as Buku[];
}

/** Apakah guru yang sedang masuk boleh mengelola koleksi. */
export async function adminBuku(): Promise<boolean> {
  const supabase = await createClient();
  if (!supabase) return false;
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return false;
  const { data } = await supabase.from("guru").select("is_admin").eq("id", user.id).maybeSingle();
  return data?.is_admin === true;
}
