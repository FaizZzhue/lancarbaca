import { AKSEN_DEFAULT, AKSEN_PER_JENJANG } from "@/constants/kelas";
import type { AksenJenjang, RingkasanSesiSiswa } from "@/types/asesmen";

export function aksenJenjang(jenjang: number): AksenJenjang {
  return AKSEN_PER_JENJANG[jenjang] ?? AKSEN_DEFAULT;
}

export function petakanSesiTerbaru(
  sesi: { siswa_id: string; kcpm: number; akurasi: number }[],
): Record<string, RingkasanSesiSiswa> {
  const peta: Record<string, RingkasanSesiSiswa> = {};
  for (const s of sesi) {
    const ada = peta[s.siswa_id];
    if (!ada) {
      peta[s.siswa_id] = { kcpm: Math.round(s.kcpm), akurasi: Math.round(s.akurasi), jumlahSesi: 1 };
    } else {
      ada.jumlahSesi += 1;
    }
  }
  return peta;
}
