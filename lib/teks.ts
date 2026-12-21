/** Bagian murni bank teks: analisis isi dan validasi teks buatan guru. */
import { z } from "zod";
import { countWords } from "./scoring";

export const KATA_MIN = 20;
export const KATA_MAKS = 300;

export interface AnalisisTeks {
  jumlahKata: number;
  /** Angka sebaiknya ditulis dengan huruf: pengenal suara kadang menulisnya berbeda. */
  adaAngka: boolean;
}

export function analisisTeks(isi: string): AnalisisTeks {
  return { jumlahKata: countWords(isi), adaAngka: /\d/.test(isi) };
}

/** Rapikan isi: seragamkan baris baru, buang spasi di ujung baris, maksimal satu baris kosong. */
export function rapikanIsi(isi: string): string {
  return isi
    .replace(/\r\n?/g, "\n")
    .split("\n")
    .map((b) => b.trim())
    .join("\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

export const skemaTeks = z.object({
  judul: z.string().trim().min(1, "Judul wajib diisi.").max(120, "Judul maksimal 120 karakter."),
  jenjang: z.coerce
    .number({ message: "Pilih jenjang teks." })
    .int()
    .min(1, "Pilih jenjang teks.")
    .max(6, "Pilih jenjang teks."),
  isi: z
    .string()
    .transform(rapikanIsi)
    .pipe(
      z
        .string()
        .min(1, "Isi teks wajib diisi.")
        .max(5000, "Isi teks maksimal 5.000 karakter.")
        .refine((s) => countWords(s) >= KATA_MIN, `Teks minimal ${KATA_MIN} kata.`)
        .refine((s) => countWords(s) <= KATA_MAKS, `Teks maksimal ${KATA_MAKS} kata.`),
    ),
});
