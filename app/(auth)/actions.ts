"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { galatPerKolom, pesanGalatAuth, skemaDaftar, skemaMasuk, tujuanAman } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";

export interface StatusForm {
  galat?: string;
  galatKolom?: Record<string, string>;
  info?: string;
  /** Nilai yang diketik pengguna, dikembalikan agar form tidak kosong setelah galat. */
  nilai?: Record<string, string>;
}

const SUPABASE_BELUM_SIAP: StatusForm = {
  galat: "Basis data belum dikonfigurasi. Hubungi pengelola aplikasi.",
};

const ambil = (fd: FormData, kunci: string) => String(fd.get(kunci) ?? "");

export async function masuk(_: StatusForm, fd: FormData): Promise<StatusForm> {
  const nilai = { email: ambil(fd, "email") };
  const parsed = skemaMasuk.safeParse({
    email: ambil(fd, "email").trim(),
    sandi: ambil(fd, "sandi"),
  });
  if (!parsed.success) return { galatKolom: galatPerKolom(parsed.error), nilai };

  const supabase = await createClient();
  if (!supabase) return SUPABASE_BELUM_SIAP;

  const { error } = await supabase.auth.signInWithPassword({
    email: parsed.data.email,
    password: parsed.data.sandi,
  });
  if (error) return { galat: pesanGalatAuth(error.code), nilai };

  redirect(tujuanAman(fd.get("lanjut")));
}

export async function daftar(_: StatusForm, fd: FormData): Promise<StatusForm> {
  const nilai = {
    nama: ambil(fd, "nama"),
    sekolah: ambil(fd, "sekolah"),
    email: ambil(fd, "email"),
  };
  const parsed = skemaDaftar.safeParse({
    ...nilai,
    email: nilai.email.trim(),
    sandi: ambil(fd, "sandi"),
  });
  if (!parsed.success) return { galatKolom: galatPerKolom(parsed.error), nilai };

  const supabase = await createClient();
  if (!supabase) return SUPABASE_BELUM_SIAP;

  const h = await headers();
  const asal = h.get("origin") ?? `${h.get("x-forwarded-proto") ?? "http"}://${h.get("host")}`;

  const { data, error } = await supabase.auth.signUp({
    email: parsed.data.email,
    password: parsed.data.sandi,
    options: {
      data: { nama: parsed.data.nama, sekolah: parsed.data.sekolah || null },
      emailRedirectTo: `${asal}/auth/konfirmasi`,
    },
  });
  if (error) return { galat: pesanGalatAuth(error.code), nilai };

  // Bila konfirmasi email aktif, Supabase tidak memberi galat untuk email yang sudah
  // terdaftar, tetapi mengembalikan pengguna tanpa identitas.
  if (data.user && data.user.identities?.length === 0) {
    return { galat: pesanGalatAuth("user_already_exists"), nilai };
  }
  if (!data.session) {
    return {
      info: `Akun dibuat. Buka tautan konfirmasi yang dikirim ke ${parsed.data.email}, lalu masuk.`,
    };
  }
  redirect("/dasbor");
}

export async function keluar() {
  const supabase = await createClient();
  await supabase?.auth.signOut();
  redirect("/masuk");
}
