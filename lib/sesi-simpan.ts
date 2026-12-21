/**
 * Bagian murni penyimpanan sesi: validasi permintaan klien, penghitungan ulang skor di
 * server, dan penyusunan ulang kata dari baris detail_kata yang tersimpan.
 *
 * Prinsip: klien hanya mengirim transkrip mentah, durasi, dan koreksi guru. Skor TIDAK
 * pernah diterima dari klien; server menjajarkan ulang dengan teks dari basis data.
 */
import { z } from "zod";
import {
  LABEL_KOREKSI,
  nilaiSesi,
  normalizeWord,
  rescore,
  tokenizeReference,
  type Alignment,
  type Label,
  type Skor,
  type WordResult,
} from "./scoring";

export const DURASI_MAKS_DETIK = 60;
export const TRANSKRIP_MAKS = 20_000;

export const skemaSimpanSesi = z.object({
  siswaId: z.uuid(),
  teksId: z.uuid(),
  transkrip: z.string().max(TRANSKRIP_MAKS),
  durasiDetik: z.number().finite().positive(),
  koreksi: z
    .array(z.object({ urutan: z.number().int().min(0), label: z.enum(LABEL_KOREKSI) }))
    .max(1000)
    .default([]),
});
export type PermintaanSimpanSesi = z.infer<typeof skemaSimpanSesi>;

export interface DetailKataBaris {
  urutan: number;
  kata_acuan: string;
  kata_terbaca: string | null;
  label: Label;
  dikoreksi_guru: boolean;
}

export interface ParamSimpanSesi {
  p_durasi_detik: number;
  p_kcpm: number;
  p_akurasi: number;
  p_jumlah_benar: number;
  p_jumlah_salah: number;
  p_jumlah_terlewat: number;
  p_transkrip: string;
  p_detail: DetailKataBaris[];
}

export class GalatSimpan extends Error {}

/**
 * Hitung ulang skor sesi dari teks basis data. Durasi dibatasi 60 detik dan dibulatkan
 * 2 desimal; koreksi di luar jangkauan kata diabaikan.
 */
export function siapkanSimpan(isiTeks: string, req: PermintaanSimpanSesi): ParamSimpanSesi {
  const durasi = Math.round(Math.min(req.durasiDetik, DURASI_MAKS_DETIK) * 100) / 100;
  if (durasi <= 0) throw new GalatSimpan("Durasi sesi tidak valid.");

  const jumlahKata = tokenizeReference(isiTeks).length;
  const koreksi = req.koreksi.filter((k) => k.urutan < jumlahKata);
  const { alignment, skor } = nilaiSesi(isiTeks, req.transkrip, durasi, koreksi);
  if (skor.jumlahBenar + skor.jumlahSalah + skor.jumlahTerlewat === 0) {
    throw new GalatSimpan("Belum ada kata yang dinilai. Ulangi sesi membaca.");
  }

  return {
    p_durasi_detik: skor.durasiDetik,
    p_kcpm: skor.kcpm,
    p_akurasi: skor.akurasi,
    p_jumlah_benar: skor.jumlahBenar,
    p_jumlah_salah: skor.jumlahSalah,
    p_jumlah_terlewat: skor.jumlahTerlewat,
    p_transkrip: req.transkrip.trim(),
    p_detail: alignment.words.map((w) => ({
      urutan: w.urutan,
      kata_acuan: w.tampil,
      kata_terbaca: w.kataTerbaca,
      label: w.label,
      dikoreksi_guru: w.dikoreksiGuru,
    })),
  };
}

/**
 * Susun kembali kata untuk ditampilkan dari detail_kata. Bila teks aslinya masih ada dan
 * jumlah katanya sama, pembagian paragraf diambil dari teks; bila tidak, satu paragraf.
 */
export function susunKataTersimpan(detail: DetailKataBaris[], isiTeks: string | null): Alignment {
  const urut = [...detail].sort((a, b) => a.urutan - b.urutan);
  const ref = isiTeks ? tokenizeReference(isiTeks) : [];
  const cocok = ref.length === urut.length;

  const words: WordResult[] = urut.map((d, i) => ({
    urutan: d.urutan,
    tampil: d.kata_acuan,
    token: normalizeWord(d.kata_acuan),
    paragraf: cocok ? ref[i].paragraf : 0,
    kataTerbaca: d.kata_terbaca,
    label: d.label,
    dikoreksiGuru: d.dikoreksi_guru,
  }));
  let posisi = -1;
  for (const w of words) if (w.label === "benar" || w.label === "salah") posisi = w.urutan;
  return { words, insertions: [], posisiTerakhir: posisi };
}

/** Skor dari kolom sesi_asesmen (sumber kebenaran), ditambah hitungan belum dibaca. */
export function skorTersimpan(
  sesi: {
    durasi_detik: number | string;
    kcpm: number;
    akurasi: number | string;
    jumlah_benar: number;
    jumlah_salah: number;
    jumlah_terlewat: number;
  },
  words: Pick<WordResult, "label">[],
): Skor {
  return {
    ...rescore(words, Number(sesi.durasi_detik)),
    jumlahBenar: sesi.jumlah_benar,
    jumlahSalah: sesi.jumlah_salah,
    jumlahTerlewat: sesi.jumlah_terlewat,
    kcpm: sesi.kcpm,
    akurasi: Number(sesi.akurasi),
  };
}
