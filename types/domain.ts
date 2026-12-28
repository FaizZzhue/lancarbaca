/** Domain entities dan bentuk data ringkas dari Supabase yang dipakai lintas antarmuka. */

export interface SiswaRingkas {
  id: string;
  nama_panggilan: string;
  nomor_absen: number | null;
}

export interface SiswaBaru {
  nama_panggilan: string;
  nomor_absen: number | null;
}

export interface KelasDenganSiswa {
  id: string;
  nama_kelas: string;
  jenjang: number;
  target_kcpm: number | null;
  is_demo: boolean;
  siswa: SiswaRingkas[];
}

export interface TeksRingkas {
  id: string;
  judul: string;
  jenjang: number;
  isi: string;
  jumlah_kata: number;
  dibuat_oleh: string | null;
  created_at?: string | null;
}

export interface TeksBawaan {
  id: string;
  judul: string;
  jenjang: number;
  latihan?: boolean;
  isi: string;
}

export type TeksLatihan = TeksBawaan;

export interface AnalisisTeks {
  jumlahKata: number;
  adaAngka: boolean;
}

export type SumberBuku = "google_books" | "open_library" | "lets_read";

export interface Buku {
  id: string;
  judul: string;
  penulis: string | null;
  jenjang_min: number;
  jenjang_maks: number;
  bahasa: string;
  sumber: SumberBuku;
  tautan_baca: string;
  sampul_url: string | null;
  lisensi: string | null;
  deskripsi_singkat: string | null;
}

export interface HasilBuku {
  sumber: SumberBuku;
  id_sumber: string;
  judul: string;
  penulis: string | null;
  bahasa: string;
  tautan_baca: string;
  sampul_url: string | null;
  lisensi: string | null;
  deskripsi_singkat: string | null;
}

export type NadaCerita = "brand" | "warm" | "sky" | "lavender";

export interface InfoIlustrasi {
  src: string;
  alt: string;
  nada: NadaCerita;
}

/** Status yang dikembalikan aksi server ke form (useActionState). */
export interface StatusForm {
  ok?: number;
  galat?: string;
  tautan?: { href: string; label: string };
  galatKolom?: Record<string, string>;
  info?: string;
  nilai?: Record<string, string>;
}
