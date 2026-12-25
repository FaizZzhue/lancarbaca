import { z } from "zod";

export const skemaProfil = z.object({
  nama: z.string().trim().min(1, "Nama wajib diisi.").max(100, "Nama terlalu panjang."),
  sekolah: z
    .string()
    .trim()
    .max(150, "Nama sekolah terlalu panjang.")
    .transform((s) => s || null),
  avatar_url: z
    .string()
    .max(120_000, "Ukuran foto profil terlalu besar.")
    .refine((v) => v === "" || v.startsWith("data:image/"), "Format foto tidak valid.")
    .optional(),
});

export const skemaGantiSandi = z
  .object({
    sandi_baru: z
      .string()
      .min(8, "Kata sandi baru minimal 8 karakter.")
      .max(72, "Kata sandi maksimal 72 karakter."),
    konfirmasi_sandi: z.string().min(1, "Konfirmasi kata sandi wajib diisi."),
  })
  .refine((d) => d.sandi_baru === d.konfirmasi_sandi, {
    path: ["konfirmasi_sandi"],
    message: "Konfirmasi kata sandi tidak cocok.",
  });
