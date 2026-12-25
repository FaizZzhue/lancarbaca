import type { JenisGalatSuara, LabelKoreksi } from "@/types/scoring";

export const LABEL_KOREKSI: readonly LabelKoreksi[] = ["benar", "salah", "terlewat"] as const;

export const DURASI_MAKS_DETIK = 60;
export const TRANSKRIP_MAKS = 20_000;

export const PESAN_GALAT: Record<JenisGalatSuara, { judul: string; isi: string }> = {
  "tidak-didukung": {
    judul: "Peramban belum didukung",
    isi: "Gunakan Chrome atau Edge di laptop, Chrome di Android, atau Safari di iPhone untuk menjalankan sesi membaca.",
  },
  "izin-ditolak": {
    judul: "Izin mikrofon ditolak",
    isi: "Klik ikon gembok di samping alamat situs, izinkan Mikrofon, lalu muat ulang halaman.",
  },
  "layanan-menolak": {
    judul: "Pengenalan suara belum bisa dimulai",
    isi: "Izin situs sudah ada, tetapi layanan suara di perangkat ini masih menolak. Tunggu sekitar satu menit atau muat ulang halaman, lalu coba lagi. Bila tetap gagal di Android, izinkan Mikrofon untuk aplikasi Google di pengaturan HP.",
  },
  "tidak-ada-mikrofon": {
    judul: "Mikrofon tidak ditemukan",
    isi: "Pastikan mikrofon terpasang dan tidak sedang dipakai aplikasi lain, lalu coba lagi.",
  },
  "butuh-https": {
    judul: "Koneksi tidak aman",
    isi: "Mikrofon hanya dapat dipakai di situs HTTPS. Buka LancarBaca melalui alamat https://.",
  },
  jaringan: {
    judul: "Koneksi internet terputus",
    isi: "Pengenalan suara membutuhkan internet. Periksa koneksi, lalu coba lagi.",
  },
  lainnya: {
    judul: "Pengenalan suara berhenti",
    isi: "Terjadi kendala pada pengenalan suara. Coba mulai ulang sesi.",
  },
};
