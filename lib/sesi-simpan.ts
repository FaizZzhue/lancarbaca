import { DURASI_MAKS_DETIK } from "@/constants/scoring";
import { nilaiSesi, normalizeWord, rescore, tokenizeReference } from "@/lib/scoring";
import type { PermintaanSimpanSesi } from "@/schemas/sesi";
import type { Alignment, DetailKataBaris, ParamSimpanSesi, Skor, WordResult } from "@/types/scoring";

export class GalatSimpan extends Error {}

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
