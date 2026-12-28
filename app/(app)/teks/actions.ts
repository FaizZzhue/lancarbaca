"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { galatPerKolom } from "@/lib/auth";
import type { StatusForm } from "@/types/domain";
import { analisisTeks } from "@/lib/teks";
import { skemaTeks } from "@/schemas/teks";
import { createClient } from "@/lib/supabase/server";

const ambil = (fd: FormData, k: string) => String(fd.get(k) ?? "");
const GAGAL = "Gagal menyimpan teks. Periksa koneksi, lalu coba lagi.";

async function klien() {
  const supabase = await createClient();
  if (!supabase) throw new Error("Basis data belum dikonfigurasi.");
  return supabase;
}

function baca(fd: FormData) {
  const nilai = { judul: ambil(fd, "judul"), jenjang: ambil(fd, "jenjang"), isi: ambil(fd, "isi") };
  const parsed = skemaTeks.safeParse(nilai);
  return { nilai, parsed };
}

export async function simpanTeks(_: StatusForm, fd: FormData): Promise<StatusForm> {
  const id = ambil(fd, "id");
  const { nilai, parsed } = baca(fd);
  if (!parsed.success) return { galatKolom: galatPerKolom(parsed.error), nilai };

  const data = { ...parsed.data, jumlah_kata: analisisTeks(parsed.data.isi).jumlahKata };
  const supabase = await klien();

  let tujuan: string;
  if (id) {
    // RLS hanya mengizinkan mengubah teks milik sendiri; teks bawaan menghasilkan 0 baris.
    const { error, count } = await supabase
      .from("teks_bacaan")
      .update(data, { count: "exact" })
      .eq("id", id);
    if (error || count === 0) return { galat: GAGAL, nilai };
    tujuan = `/teks/${id}`;
  } else {
    const { data: baru, error } = await supabase
      .from("teks_bacaan")
      .insert(data)
      .select("id")
      .single();
    if (error || !baru) return { galat: GAGAL, nilai };
    tujuan = `/teks/${baru.id}`;
  }
  revalidatePath("/teks");
  revalidatePath(tujuan);
  redirect(tujuan);
}

export async function hapusTeks(id: string): Promise<StatusForm> {
  const supabase = await klien();
  const { error, count } = await supabase
    .from("teks_bacaan")
    .delete({ count: "exact" })
    .eq("id", id);
  if (error || count === 0) return { galat: "Gagal menghapus teks. Coba lagi." };
  revalidatePath("/teks");
  redirect("/teks");
}
