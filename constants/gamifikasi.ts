import type { KodeLencana } from "@/types/gamifikasi";

export const AKURASI_BINTANG_PERTAMA = 90;
export const AKURASI_EMAS = 95;
export const SESI_RAJIN = 5;
export const BINTANG_PER_SISWA = 3;

export const LENCANA: Record<KodeLencana, { nama: string; syarat: string }> = {
  "langkah-pertama": { nama: "Langkah Pertama", syarat: "Menyelesaikan sesi pertama" },
  "rekor-baru": { nama: "Rekor Baru", syarat: "Melampaui KCPM tertinggi sebelumnya" },
  "akurasi-emas": { nama: "Akurasi Emas", syarat: "Akurasi 95% atau lebih" },
  "naik-terus": { nama: "Naik Terus", syarat: "KCPM naik tiga kali berturut-turut" },
  "rajin-membaca": { nama: "Rajin Membaca", syarat: "Sudah lima sesi membaca" },
  "capai-target": { nama: "Capai Target", syarat: "Mencapai target KCPM kelas" },
};
