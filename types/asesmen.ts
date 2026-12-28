import type { KodeLencana, SesiSkor } from "@/types/gamifikasi";
import type { TeksRingkas } from "@/types/domain";

export type JenisHewanLevel =
  | "kelinci"
  | "kucing"
  | "panda"
  | "beruang"
  | "rubah"
  | "burung-hantu"
  | "penyu"
  | "singa";

export interface DataHewanLevel {
  jenis: JenisHewanLevel;
  nama: string;
  latar: string;
}

export interface TahapBacaResmi {
  kode: "B1" | "B2" | "B3" | "C";
  nama: string;
}

export interface AksenJenjang {
  lencana: string;
  strip: string;
  sorot: string;
}

export interface RingkasanSesiSiswa {
  kcpm: number;
  akurasi: number;
  jumlahSesi: number;
}

export interface SesiRingkasLevel {
  id?: string;
  tanggal?: string;
  siswa_id: string;
  teks_id: string | null;
  kcpm: number;
  akurasi: number;
}

export interface LevelBacaan {
  level: number;
  teks: TeksRingkas;
  selesai: boolean;
  lulus: boolean;
  terkunci: boolean;
  bintang: 0 | 1 | 2 | 3;
  poin: number;
  kcpmTerbaik: number | null;
}

export interface RingkasanPetaSiswa {
  levels: LevelBacaan[];
  jumlahSelesai: number;
  totalBintang: number;
  totalPoin: number;
  levelBerikutnya: LevelBacaan | null;
}

export interface SesiPapan extends SesiSkor {
  siswa_id: string;
  jumlah_benar: number;
  teks: { id: string; judul: string; jenjang: number } | null;
}

export interface LencanaKelasItem {
  kode: KodeLencana;
  jumlahPeraih: number;
}

export interface CeritaKelasItem {
  id: string;
  judul: string;
  jenjang: number;
  kaliDibaca: number;
}

export interface RingkasanPapan {
  totalSesi: number;
  totalKataBenar: number;
  siswaAktif: number;
  totalSiswa: number;
  koleksiLencana: LencanaKelasItem[];
  ceritaDitaklukkan: CeritaKelasItem[];
  pesanSemangat: string;
}
