import { z } from "zod";
import { HOST_SAMPUL, SAMPUL_LETS_READ, SUMBER_BUKU } from "@/constants/buku";
import { hostDiizinkan, sampulAsli } from "@/lib/buku";

export const skemaCari = z.object({
  sumber: z.enum(["google_books", "open_library"]),
  q: z.string().trim().min(2, "Ketik minimal 2 huruf.").max(100, "Kata kunci terlalu panjang."),
});

const jenjang = z.coerce
  .number({ message: "Pilih jenjang." })
  .int()
  .min(1, "Pilih jenjang.")
  .max(6, "Pilih jenjang.");

const opsional = (maks: number, nama: string) =>
  z
    .string()
    .trim()
    .max(maks, `${nama} maksimal ${maks} karakter.`)
    .transform((s) => s || null);

const sampulDiizinkan = (url: string) =>
  hostDiizinkan(url, HOST_SAMPUL) || SAMPUL_LETS_READ.test(url);

export const skemaBuku = z
  .object({
    judul: z.string().trim().min(1, "Judul wajib diisi.").max(200, "Judul maksimal 200 karakter."),
    penulis: opsional(200, "Penulis"),
    jenjang_min: jenjang,
    jenjang_maks: jenjang,
    bahasa: z.string().trim().min(1, "Bahasa wajib diisi.").max(40, "Bahasa terlalu panjang."),
    sumber: z.enum(["google_books", "open_library", "lets_read"], { message: "Pilih sumber." }),
    id_sumber: opsional(200, "Id sumber"),
    tautan_baca: z.string().trim().min(1, "Tautan wajib diisi.").max(500, "Tautan terlalu panjang."),
    sampul_url: opsional(500, "Tautan sampul").transform((s) => s && sampulAsli(s)),
    lisensi: opsional(100, "Lisensi"),
    deskripsi_singkat: opsional(500, "Deskripsi"),
  })
  .superRefine((b, ctx) => {
    if (b.jenjang_min > b.jenjang_maks) {
      ctx.addIssue({
        code: "custom",
        path: ["jenjang_maks"],
        message: "Jenjang akhir tidak boleh di bawah jenjang awal.",
      });
    }
    const s = SUMBER_BUKU[b.sumber];
    if (b.tautan_baca && !hostDiizinkan(b.tautan_baca, s.host)) {
      ctx.addIssue({
        code: "custom",
        path: ["tautan_baca"],
        message: `Tautan harus diawali https:// dan berasal dari ${s.host.join(" atau ")}.`,
      });
    }
    if (b.sampul_url && !sampulDiizinkan(b.sampul_url)) {
      ctx.addIssue({
        code: "custom",
        path: ["sampul_url"],
        message:
          "Salin alamat gambar sampul dari Let's Read, Open Library, atau Google Books. Kosongkan untuk sampul bawaan.",
      });
    }
  });
