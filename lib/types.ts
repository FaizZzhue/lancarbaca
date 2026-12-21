/** Bentuk data dari Supabase yang dipakai antarmuka (subset kolom tabel). */

export interface SiswaRingkas {
  id: string;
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
}
