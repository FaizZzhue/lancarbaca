"use server";

import { revalidatePath } from "next/cache";
import { galatPerKolom } from "@/lib/auth";
import { skemaBuku } from "@/schemas/buku";
import type { StatusForm } from "@/types/domain";
import { createClient } from "@/lib/supabase/server";

const KOLOM = [
  "judul",
  "penulis",
  "jenjang_min",
  "jenjang_maks",
  "bahasa",
  "sumber",
  "id_sumber",
  "tautan_baca",
  "sampul_url",
  "lisensi",
  "deskripsi_singkat",
] as const;

async function klien() {
  const supabase = await createClient();
  if (!supabase) throw new Error("Basis data belum dikonfigurasi.");
  return supabase;
}

/** Tambah atau ubah buku. RLS hanya mengizinkan admin. */
export async function simpanBuku(_: StatusForm, fd: FormData): Promise<StatusForm> {
  const id = String(fd.get("id") ?? "");
  const parsed = skemaBuku.safeParse(
    Object.fromEntries(KOLOM.map((k) => [k, String(fd.get(k) ?? "")])),
  );
  if (!parsed.success) return { galatKolom: galatPerKolom(parsed.error) };

  const supabase = await klien();
  // id_sumber tidak ditampilkan di form ubah, jadi nilainya jangan ditimpa.
  const { id_sumber, ...isi } = parsed.data;
  const { error, count } = id
    ? await supabase.from("koleksi_buku").update(isi, { count: "exact" }).eq("id", id)
    : await supabase.from("koleksi_buku").insert({ ...isi, id_sumber }, { count: "exact" });
  if (error?.code === "23505") return { galat: "Buku ini sudah ada di koleksi." };
  if (error || count === 0) return { galat: "Gagal menyimpan buku. Hanya admin yang bisa." };
  revalidatePath("/pojok-baca");
  revalidatePath("/pojok-baca/kelola");
  return { ok: Date.now() };
}

export async function hapusBuku(id: string): Promise<StatusForm> {
  const supabase = await klien();
  const { error, count } = await supabase
    .from("koleksi_buku")
    .delete({ count: "exact" })
    .eq("id", id);
  if (error || count === 0) return { galat: "Gagal menghapus buku. Coba lagi." };
  revalidatePath("/pojok-baca");
  revalidatePath("/pojok-baca/kelola");
  return { ok: Date.now() };
}
