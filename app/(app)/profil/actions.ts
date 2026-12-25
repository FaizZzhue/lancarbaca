"use server";

import { revalidatePath } from "next/cache";
import { galatPerKolom, pesanGalatAuth } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { skemaGantiSandi, skemaProfil } from "@/schemas/profil";
import type { StatusForm } from "@/types/domain";

const ambil = (fd: FormData, k: string) => String(fd.get(k) ?? "");

export async function ubahProfil(_: StatusForm, fd: FormData): Promise<StatusForm> {
  const nilai = {
    nama: ambil(fd, "nama"),
    sekolah: ambil(fd, "sekolah"),
    avatar_url: ambil(fd, "avatar_url"),
  };
  const parsed = skemaProfil.safeParse(nilai);
  if (!parsed.success) return { galatKolom: galatPerKolom(parsed.error), nilai };

  const supabase = await createClient();
  if (!supabase) return { galat: "Basis data belum dikonfigurasi.", nilai };

  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { galat: "Sesi masuk telah berakhir. Silakan masuk kembali.", nilai };

  // Tabel guru membatasi izin UPDATE hanya pada kolom (nama, sekolah) sesuai migrasi RLS.
  const { error } = await supabase
    .from("guru")
    .update({ nama: parsed.data.nama, sekolah: parsed.data.sekolah })
    .eq("id", user.id);

  if (error) return { galat: "Gagal menyimpan profil. Coba lagi.", nilai };

  if (fd.has("avatar_url")) {
    const avatarBaru = parsed.data.avatar_url || null;
    await supabase.auth.updateUser({ data: { avatar_url: avatarBaru } });
  }

  revalidatePath("/profil");
  revalidatePath("/dasbor");
  revalidatePath("/", "layout");
  return { ok: Date.now(), info: "Profil berhasil diperbarui." };
}

export async function gantiSandi(_: StatusForm, fd: FormData): Promise<StatusForm> {
  const nilai = {
    sandi_baru: ambil(fd, "sandi_baru"),
    konfirmasi_sandi: ambil(fd, "konfirmasi_sandi"),
  };
  const parsed = skemaGantiSandi.safeParse(nilai);
  if (!parsed.success) return { galatKolom: galatPerKolom(parsed.error) };

  const supabase = await createClient();
  if (!supabase) return { galat: "Basis data belum dikonfigurasi." };

  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { galat: "Sesi masuk telah berakhir. Silakan masuk kembali." };

  const { error } = await supabase.auth.updateUser({ password: parsed.data.sandi_baru });
  if (error) {
    if (error.code === "same_password") {
      return { galatKolom: { sandi_baru: "Kata sandi baru harus berbeda dari kata sandi saat ini." } };
    }
    return { galat: pesanGalatAuth(error.code) };
  }

  return { ok: Date.now(), info: "Kata sandi berhasil diperbarui." };
}
