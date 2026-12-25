import { z } from "zod";
import { KATA_MAKS, KATA_MIN } from "@/constants/teks";
import { countWords } from "@/lib/scoring";
import { rapikanIsi } from "@/lib/teks";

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
