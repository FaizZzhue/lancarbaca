import type { DataHewanLevel, TahapBacaResmi } from "@/types/asesmen";

/** Pemetaan jenjang SD ke tahap perjenjangan buku resmi BSKAP Kemendikbudristek No. 030/P/2022. */
export const TAHAP_BACA_BSKAP: Readonly<Record<number, TahapBacaResmi>> = {
  1: { kode: "B1", nama: "Pembaca Awal 1" },
  2: { kode: "B2", nama: "Pembaca Awal 2" },
  3: { kode: "B3", nama: "Pembaca Awal 3" },
  4: { kode: "B3", nama: "Pembaca Awal 3" },
  5: { kode: "C", nama: "Pembaca Lancar" },
  6: { kode: "C", nama: "Pembaca Lancar" },
};

export const HEWAN_LEVEL: readonly DataHewanLevel[] = [
  { jenis: "kelinci", nama: "Kelinci", latar: "bg-brand-soft" },
  { jenis: "kucing", nama: "Kucing", latar: "bg-warm-soft" },
  { jenis: "panda", nama: "Panda", latar: "bg-sky-soft" },
  { jenis: "beruang", nama: "Beruang", latar: "bg-perayaan" },
  { jenis: "rubah", nama: "Rubah", latar: "bg-warm-soft" },
  { jenis: "burung-hantu", nama: "Burung Hantu", latar: "bg-lavender-soft" },
  { jenis: "penyu", nama: "Penyu", latar: "bg-brand-soft" },
  { jenis: "singa", nama: "Singa", latar: "bg-perayaan" },
] as const;

export const KOORDINAT_JALUR_X = [200, 105, 200, 295] as const;

export const POSISI_JALUR_KELAS = [
  "justify-center",
  "justify-start pl-8 sm:pl-24",
  "justify-center",
  "justify-end pr-8 sm:pr-24",
] as const;
