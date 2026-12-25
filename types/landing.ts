import type { BounceCardItem } from "@/components/reactbits/bounce-cards";
import type { NadaCerita } from "@/types/domain";
import type { Label } from "@/types/scoring";

export interface KataDemo {
  kata: string;
  labelAwal: Label;
}

export interface PosPetualangan {
  id: "pilih" | "baca" | "bintang" | "latihan-suara";
  nomor: number;
  judul: string;
  ringkas: string;
  deskripsi: string;
  ilustrasi: string;
  alt: string;
  badge: string;
  latar: string;
  teks: string;
}

export interface KartuTamanCerita {
  id: string;
  judul: string;
  jenjang: string;
  cuplikan: string;
  src: string;
  alt: string;
  kataKunci: string;
  petunjuk: string;
  hurufAcak: readonly string[];
  nada: NadaCerita;
}

export interface FaktaSeruItem {
  id: string;
  judul: string;
  singkat: string;
  rahasia: string;
  nada: NadaCerita;
}

export type PeranId = "anak" | "ortu" | "belajar";

export interface DetailPeran {
  id: PeranId;
  tab: string;
  judul: string;
  ringkas: string;
  poin: readonly string[];
  badge: string;
  latar: string;
  teks: string;
  sorotan: readonly { judul: string; isi: string }[];
  kartu: readonly BounceCardItem[];
}

export interface KelompokJenjang {
  id: "semua" | "awal" | "menengah" | "lanjut";
  judul: string;
  subjudul: string;
  jenjangList: readonly number[];
  gambar: string;
  latar: string;
  teks: string;
}
