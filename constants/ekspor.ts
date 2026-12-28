export const JUDUL_REKAP_EKSPOR = "Hasil Rekapan LancarBaca";
export const JUDUL_LAPORAN_EXCEL = "REKAPITULASI LAPORAN HASIL ASESMEN MEMBACA";
export const NAMA_APLIKASI_EKSPOR = "LancarBaca";

export const CATATAN_LAPORAN_EXCEL = [
  "1. Laporan ini dihasilkan otomatis oleh aplikasi LancarBaca.",
  "2. KCPM adalah Kata Correct Per Menit (kecepatan dan ketepatan membaca nyaring).",
  "3. Disarankan cetak menggunakan ukuran kertas A4 atau F4 orientasi mendatar (Landscape).",
] as const;

export const LEBAR_KOLOM_EXCEL = [6, 11, 24, 20, 28, 15, 19, 13, 14, 14, 18] as const;

export const LABEL_STATUS_EKSPOR = {
  capai: "Mencapai target",
  bawah: "Di bawah target",
  "tanpa-target": "Tanpa target",
  "belum-dinilai": "Belum dinilai",
} as const;

export const KOLOM_EKSPOR = [
  "No Absen",
  "Nama Siswa",
  "Tanggal Sesi Terakhir",
  "Teks Sesi Terakhir",
  "KCPM Terakhir",
  "Akurasi Terakhir (%)",
  "Jumlah Sesi",
  "Rerata KCPM",
  "Target KCPM",
  "Status",
] as const;
