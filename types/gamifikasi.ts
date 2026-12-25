export interface SesiSkor {
  id: string;
  tanggal: string;
  kcpm: number;
  akurasi: number | string;
}

export interface SesiSiswa extends SesiSkor {
  siswa_id: string;
}

export type JumlahBintang = 1 | 2 | 3;

export type KodeLencana =
  | "langkah-pertama"
  | "rekor-baru"
  | "akurasi-emas"
  | "naik-terus"
  | "rajin-membaca"
  | "capai-target";

export interface LencanaSiswa {
  kode: KodeLencana;
  sesiId: string;
  baru: boolean;
}

export interface Perayaan {
  bintang: JumlahBintang;
  lencanaBaru: KodeLencana[];
  pesan: string;
}

export interface BintangKelas {
  total: number;
  target: number;
  persen: number;
}

export interface SiswaBerkembang {
  id: string;
  nama: string;
  kenaikan: number;
}

export interface MasaTautan {
  kedaluwarsa_pada: string;
  dicabut_pada: string | null;
}

export type KondisiBaca = "akurasi-rendah" | "bawah-target" | "lancar";

export interface SumberLaporan {
  siswa: { nama_panggilan: string };
  kelas: { nama_kelas: string; target_kcpm: number | null; is_demo: boolean };
  sekolah: string | null;
  sesi: readonly SesiSkor[];
  kataSulit: readonly string[];
}

export interface LaporanOrtu {
  nama: string;
  kelas: string;
  sekolah: string | null;
  contoh: boolean;
  target: number | null;
  terakhir: { tanggal: string; kcpm: number; akurasi: number; bintang: JumlahBintang };
  grafik: { tanggal: string; kcpm: number; akurasi: number }[];
  lencana: KodeLencana[];
  kataLatihan: string[];
  saran: readonly string[];
}
