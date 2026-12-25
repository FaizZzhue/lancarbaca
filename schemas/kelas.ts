import { z } from "zod";

const angkaOpsional = (min: number, max: number, pesan: string) =>
  z
    .string()
    .trim()
    .transform((s, ctx) => {
      if (s === "") return null;
      const n = Number(s);
      if (!Number.isInteger(n) || n < min || n > max) {
        ctx.addIssue({ code: "custom", message: pesan });
        return z.NEVER;
      }
      return n;
    });

export const skemaKelas = z.object({
  nama_kelas: z
    .string()
    .trim()
    .min(1, "Nama kelas wajib diisi.")
    .max(60, "Nama kelas maksimal 60 karakter."),
  jenjang: z.coerce
    .number({ message: "Pilih jenjang kelas." })
    .int()
    .min(1, "Pilih jenjang kelas.")
    .max(6, "Pilih jenjang kelas."),
  target_kcpm: angkaOpsional(1, 300, "Target KCPM harus bilangan bulat 1–300."),
});

export const skemaUbahKelas = skemaKelas.extend({
  target_bintang: angkaOpsional(1, 2000, "Target bintang harus bilangan bulat 1–2000."),
  layar_perayaan: z.string().transform((s) => s === "ya"),
});

export const skemaSiswa = z.object({
  nama_panggilan: z
    .string()
    .trim()
    .min(1, "Nama panggilan wajib diisi.")
    .max(60, "Nama panggilan maksimal 60 karakter."),
  nomor_absen: angkaOpsional(1, 99, "Nomor absen harus bilangan bulat 1–99."),
});
