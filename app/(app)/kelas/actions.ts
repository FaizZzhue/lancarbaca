"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { galatPerKolom } from "@/lib/auth";
import type { StatusForm } from "@/types/domain";
import { uraiDaftarSiswa } from "@/lib/kelas";
import { skemaKelas, skemaSiswa, skemaUbahKelas } from "@/schemas/kelas";
import { createClient } from "@/lib/supabase/server";

const ambil = (fd: FormData, k: string) => String(fd.get(k) ?? "");
const GAGAL: StatusForm = { galat: "Gagal menyimpan. Periksa koneksi, lalu coba lagi." };
const NOMOR_GANDA = "Nomor absen sudah dipakai siswa lain di kelas ini.";

async function klien() {
  const supabase = await createClient();
  if (!supabase) throw new Error("Basis data belum dikonfigurasi.");
  return supabase;
}

/** Kelas baru langsung dibuka agar guru bisa menambahkan siswa. */
export async function buatKelas(_: StatusForm, fd: FormData): Promise<StatusForm> {
  const nilai = {
    nama_kelas: ambil(fd, "nama_kelas"),
    jenjang: ambil(fd, "jenjang"),
    target_kcpm: ambil(fd, "target_kcpm"),
  };
  const parsed = skemaKelas.safeParse(nilai);
  if (!parsed.success) return { galatKolom: galatPerKolom(parsed.error), nilai };

  const supabase = await klien();
  const { data, error } = await supabase.from("kelas").insert(parsed.data).select("id").single();
  if (error || !data) return { ...GAGAL, nilai };
  revalidatePath("/kelas");
  redirect(`/kelas/${data.id}`);
}

export async function ubahKelas(_: StatusForm, fd: FormData): Promise<StatusForm> {
  const id = ambil(fd, "id");
  const nilai = {
    nama_kelas: ambil(fd, "nama_kelas"),
    jenjang: ambil(fd, "jenjang"),
    target_kcpm: ambil(fd, "target_kcpm"),
    target_bintang: ambil(fd, "target_bintang"),
    layar_perayaan: ambil(fd, "layar_perayaan"),
  };
  const parsed = skemaUbahKelas.safeParse(nilai);
  if (!parsed.success) return { galatKolom: galatPerKolom(parsed.error), nilai };

  const supabase = await klien();
  const { error, count } = await supabase
    .from("kelas")
    .update(parsed.data, { count: "exact" })
    .eq("id", id);
  if (error || count === 0) return { ...GAGAL, nilai };
  revalidatePath("/kelas");
  revalidatePath(`/kelas/${id}`);
  revalidatePath("/dasbor");
  return { ok: Date.now() };
}

export async function hapusKelas(id: string): Promise<StatusForm> {
  const supabase = await klien();
  const { error, count } = await supabase.from("kelas").delete({ count: "exact" }).eq("id", id);
  if (error || count === 0) return { galat: "Gagal menghapus kelas. Coba lagi." };
  revalidatePath("/kelas");
  redirect("/kelas");
}

/** Tambah satu atau beberapa siswa sekaligus (satu nama per baris). */
export async function tambahSiswa(_: StatusForm, fd: FormData): Promise<StatusForm> {
  const kelasId = ambil(fd, "kelas_id");
  const daftar = ambil(fd, "daftar");
  const nilai = { daftar };
  if (!daftar.trim()) return { galatKolom: { daftar: "Tulis minimal satu nama siswa." }, nilai };

  const supabase = await klien();
  const { data: ada, error: galatBaca } = await supabase
    .from("siswa")
    .select("nomor_absen")
    .eq("kelas_id", kelasId);
  if (galatBaca) return { ...GAGAL, nilai };

  const terpakai = (ada ?? []).map((s) => s.nomor_absen).filter((n): n is number => n !== null);
  const { siswa, galat } = uraiDaftarSiswa(daftar, terpakai);
  if (galat.length) return { galatKolom: { daftar: galat.join(" ") }, nilai };

  const { error } = await supabase
    .from("siswa")
    .insert(siswa.map((s) => ({ ...s, kelas_id: kelasId })));
  if (error) return { ...(error.code === "23505" ? { galat: NOMOR_GANDA } : GAGAL), nilai };
  revalidatePath(`/kelas/${kelasId}`);
  return { ok: Date.now(), info: `${siswa.length} siswa ditambahkan.` };
}

export async function ubahSiswa(_: StatusForm, fd: FormData): Promise<StatusForm> {
  const id = ambil(fd, "id");
  const kelasId = ambil(fd, "kelas_id");
  const nilai = {
    nama_panggilan: ambil(fd, "nama_panggilan"),
    nomor_absen: ambil(fd, "nomor_absen"),
  };
  const parsed = skemaSiswa.safeParse(nilai);
  if (!parsed.success) return { galatKolom: galatPerKolom(parsed.error), nilai };

  const supabase = await klien();
  const { error, count } = await supabase
    .from("siswa")
    .update(parsed.data, { count: "exact" })
    .eq("id", id);
  if (error?.code === "23505") return { galatKolom: { nomor_absen: NOMOR_GANDA }, nilai };
  if (error || count === 0) return { ...GAGAL, nilai };
  revalidatePath(`/kelas/${kelasId}`);
  return { ok: Date.now() };
}

export async function hapusSiswa(id: string, kelasId: string): Promise<StatusForm> {
  const supabase = await klien();
  const { error, count } = await supabase.from("siswa").delete({ count: "exact" }).eq("id", id);
  if (error || count === 0) return { galat: "Gagal menghapus siswa. Coba lagi." };
  revalidatePath(`/kelas/${kelasId}`);
  return { ok: Date.now() };
}
