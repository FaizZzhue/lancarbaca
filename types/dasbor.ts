export interface SiswaKelas {
  id: string;
  nama_panggilan: string;
  nomor_absen: number | null;
}

export interface SesiRingkas {
  id: string;
  siswa_id: string;
  tanggal: string;
  kcpm: number;
  akurasi: number | string;
}

export type StatusTarget = "capai" | "bawah" | "tanpa-target" | "belum-dinilai";

export interface BarisSiswa extends SiswaKelas {
  sesiTerakhir: (Omit<SesiRingkas, "akurasi"> & { akurasi: number }) | null;
  jumlahSesi: number;
  status: StatusTarget;
}

export interface RingkasanKelas {
  jumlahSiswa: number;
  sudahDinilai: number;
  rerataKcpm: number | null;
  diBawahTarget: number | null;
  siswa: BarisSiswa[];
}

export interface SesiRingkasGrafik {
  tanggal: string;
  kcpm: number;
  akurasi: number | string;
}

export interface TitikSiswa {
  id: string;
  nama: string;
  kcpm: number;
  akurasi: number;
  status: BarisSiswa["status"];
}

export interface TitikTren {
  kunci: string;
  label: string;
  rerataKcpm: number;
  rerataAkurasi: number;
  jumlahSesi: number;
}

export interface ItemDistribusi {
  nama: string;
  nilai: number;
  warna: string;
}

export interface SesiRiwayat {
  id: string;
  tanggal: string;
  kcpm: number;
  akurasi: number | string;
  judulTeks: string | null;
}

export interface RingkasanRiwayat {
  sesi: (Omit<SesiRiwayat, "akurasi"> & { akurasi: number })[];
  terakhir: number | null;
  perubahan: number | null;
  tertinggi: number | null;
}

export interface SesiEkspor extends SesiRingkas {
  judulTeks: string | null;
}

export interface KelasEkspor {
  nama_kelas: string;
  jenjang: number;
  target_kcpm: number | null;
  sekolah?: string | null;
  namaGuru?: string | null;
}
