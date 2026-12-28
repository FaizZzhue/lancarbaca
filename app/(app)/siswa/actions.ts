"use server";

import { revalidatePath } from "next/cache";
import { headers } from "next/headers";
import { masaBerlakuSah } from "@/lib/laporan-ortu";
import { createClient } from "@/lib/supabase/server";
import { alamatDasar, buatToken, hashToken } from "@/lib/token-ortu";

export type HasilTautan = { url: string; galat?: undefined } | { url?: undefined; galat: string };

const GAGAL = "Gagal menyimpan. Periksa koneksi, lalu coba lagi.";

/** Buat tautan laporan dan cabut yang lama. Token asli hanya dikembalikan sekali ini. */
export async function buatTautanOrtu(siswaId: string, hari: number): Promise<HasilTautan> {
  if (!masaBerlakuSah(hari)) return { galat: "Pilih masa berlaku 7, 30, atau 90 hari." };
  const supabase = await createClient();
  if (!supabase) return { galat: "Basis data belum dikonfigurasi." };

  // RLS: guru hanya melihat sesi siswanya sendiri.
  const { count, error: galatBaca } = await supabase
    .from("sesi_asesmen")
    .select("id", { count: "exact", head: true })
    .eq("siswa_id", siswaId);
  if (galatBaca) return { galat: GAGAL };
  if (!count) return { galat: "Laporan bisa dibagikan setelah ada sesi yang disimpan." };

  const token = buatToken();
  const { error } = await supabase.rpc("buat_tautan_ortu", {
    p_siswa_id: siswaId,
    p_token_hash: hashToken(token),
    p_hari: hari,
  });
  if (error) return { galat: GAGAL };

  const h = await headers();
  const asal = h.get("origin") ?? `${h.get("x-forwarded-proto") ?? "http"}://${h.get("host")}`;
  revalidatePath(`/siswa/${siswaId}`);
  return { url: `${alamatDasar(process.env, asal)}/laporan/${token}` };
}

export async function cabutTautanOrtu(siswaId: string): Promise<{ galat?: string }> {
  const supabase = await createClient();
  if (!supabase) return { galat: "Basis data belum dikonfigurasi." };
  const { error } = await supabase
    .from("tautan_ortu")
    .update({ dicabut_pada: new Date().toISOString() })
    .eq("siswa_id", siswaId)
    .is("dicabut_pada", null);
  if (error) return { galat: "Gagal mencabut tautan. Coba lagi." };
  revalidatePath(`/siswa/${siswaId}`);
  return {};
}
