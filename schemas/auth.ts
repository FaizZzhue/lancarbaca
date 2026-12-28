import { z } from "zod";

export const skemaMasuk = z.object({
  email: z.email("Format email tidak valid."),
  sandi: z.string().min(1, "Kata sandi wajib diisi."),
});

export const skemaDaftar = z.object({
  nama: z.string().trim().min(1, "Nama wajib diisi.").max(100, "Nama terlalu panjang."),
  sekolah: z.string().trim().max(150, "Nama sekolah terlalu panjang."),
  email: z.email("Format email tidak valid."),
  sandi: z
    .string()
    .min(8, "Kata sandi minimal 8 karakter.")
    .max(72, "Kata sandi maksimal 72 karakter."),
});
