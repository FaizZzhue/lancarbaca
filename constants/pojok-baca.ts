import type { KelompokJenjang } from "@/types/landing";

export const KELOMPOK_JENJANG: readonly KelompokJenjang[] = [
  { id: "semua", judul: "Semua Cerita", subjudul: "Seluruh koleksi gratis", jenjangList: [1, 2, 3, 4, 5, 6], gambar: "/ilustrasi/cerita-umum.jpg", latar: "bg-brand-soft", teks: "text-brand-ink" },
  { id: "awal", judul: "Kelas 1–2", subjudul: "Kalimat pendek & ceria", jenjangList: [1, 2], gambar: "/ilustrasi/cerita-pagi-taman.jpg", latar: "bg-warm-soft", teks: "text-warm-ink" },
  { id: "menengah", judul: "Kelas 3–4", subjudul: "Petualangan & sains seru", jenjangList: [3, 4], gambar: "/ilustrasi/cerita-pulau-kecil.jpg", latar: "bg-sky-soft", teks: "text-sky-ink" },
  { id: "lanjut", judul: "Kelas 5–6", subjudul: "Kisah inspiratif panjang", jenjangList: [5, 6], gambar: "/ilustrasi/cerita-lampu-surya.jpg", latar: "bg-lavender-soft", teks: "text-lavender-ink" },
] as const;
