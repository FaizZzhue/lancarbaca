import type { RingkasanRiwayat, SesiRiwayat } from "@/types/dasbor";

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
