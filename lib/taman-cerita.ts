import type { Label } from "@/types/scoring";

export function hitungStatistikDemo(daftarLabel: readonly Label[], batas: number) {
  const terbaca = daftarLabel.slice(0, batas);
  const benar = terbaca.filter((l) => l === "benar").length;
  const dinilai = terbaca.filter((l) => l !== "belum_dibaca").length;
  const akurasi = dinilai > 0 ? Math.round((benar / dinilai) * 100) : 0;
  const kcpm = Math.round(benar * 5.2);
  const bintang = akurasi >= 95 ? 3 : akurasi >= 80 ? 2 : 1;
  return { akurasi, kcpm, bintang };
}
