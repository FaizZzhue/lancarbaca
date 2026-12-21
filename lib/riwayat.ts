/** Ringkasan riwayat asesmen satu siswa. */

export interface SesiRiwayat {
  id: string;
  tanggal: string;
  kcpm: number;
  akurasi: number | string;
  judulTeks: string | null;
}

export interface RingkasanRiwayat {
  /** Urut dari sesi terlama ke terbaru; akurasi sudah berupa angka. */
  sesi: (Omit<SesiRiwayat, "akurasi"> & { akurasi: number })[];
  terakhir: number | null;
  /** Selisih KCPM sesi terakhir terhadap sesi pertama; null bila kurang dari 2 sesi. */
  perubahan: number | null;
  tertinggi: number | null;
}

export function ringkasRiwayat(sesi: SesiRiwayat[]): RingkasanRiwayat {
  const urut = [...sesi]
    .sort((a, b) => a.tanggal.localeCompare(b.tanggal))
    .map((s) => ({ ...s, akurasi: Number(s.akurasi) }));
  const pertama = urut[0];
  const akhir = urut.at(-1);
  return {
    sesi: urut,
    terakhir: akhir?.kcpm ?? null,
    perubahan: urut.length >= 2 ? akhir!.kcpm - pertama.kcpm : null,
    tertinggi: urut.length ? Math.max(...urut.map((s) => s.kcpm)) : null,
  };
}
