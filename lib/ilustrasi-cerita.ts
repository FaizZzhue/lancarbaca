import {
  ILUSTRASI_ID,
  KATA_KUNCI_ILUSTRASI,
  KOLEKSI_ILUSTRASI_CERITA,
  NADA_JENJANG,
} from "@/constants/ilustrasi-cerita";
import type { InfoIlustrasi } from "@/types/domain";

function indeksStabil(kunci: string, jumlah: number): number {
  let hash = 0;
  for (let i = 0; i < kunci.length; i++) {
    hash = (hash * 31 + kunci.charCodeAt(i)) >>> 0;
  }
  return hash % jumlah;
}

/** Cari ilustrasi yang paling cocok dari id teks, kata kunci judul, atau variasi stabil koleksi. */
export function ilustrasiCerita({ id, judul, jenjang }: { id?: string | null; judul?: string | null; jenjang?: number | null }): InfoIlustrasi {
  if (id && ILUSTRASI_ID[id]) return ILUSTRASI_ID[id];
  if (judul) {
    const cocok = KATA_KUNCI_ILUSTRASI.find((k) => k.pola.test(judul));
    if (cocok) return { ...cocok.info, alt: `Ilustrasi cerita ${judul}` };
  }
  const kunci = `${id ?? ""}:${judul ?? ""}:${jenjang ?? ""}`.trim();
  const pilihan =
    kunci.length > 0
      ? KOLEKSI_ILUSTRASI_CERITA[indeksStabil(kunci, KOLEKSI_ILUSTRASI_CERITA.length)]
      : KOLEKSI_ILUSTRASI_CERITA[KOLEKSI_ILUSTRASI_CERITA.length - 1];
  return {
    src: pilihan.src,
    alt: judul ? `Ilustrasi cerita ${judul}` : pilihan.alt,
    nada: (jenjang && NADA_JENJANG[jenjang]) || pilihan.nada,
  };
}
