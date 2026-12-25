import { ILUSTRASI_ID, KATA_KUNCI_ILUSTRASI, NADA_JENJANG } from "@/constants/ilustrasi-cerita";
import type { InfoIlustrasi } from "@/types/domain";

/** Cari ilustrasi yang paling cocok dari id teks, judul, atau jenjang. */
export function ilustrasiCerita({ id, judul, jenjang }: { id?: string | null; judul?: string | null; jenjang?: number | null }): InfoIlustrasi {
  if (id && ILUSTRASI_ID[id]) return ILUSTRASI_ID[id];
  if (judul) {
    const cocok = KATA_KUNCI_ILUSTRASI.find((k) => k.pola.test(judul));
    if (cocok) return cocok.info;
  }
  return {
    src: "/ilustrasi/cerita-umum.jpg",
    alt: judul ? `Ilustrasi cerita ${judul}` : "Ilustrasi anak membaca buku cerita",
    nada: (jenjang && NADA_JENJANG[jenjang]) || "brand",
  };
}
