export const JUDUL_REKAP_EKSPOR = "Hasil Rekapan LancarBaca";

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
