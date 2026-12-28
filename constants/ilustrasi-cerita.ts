import type { InfoIlustrasi, NadaCerita } from "@/types/domain";

export const ILUSTRASI_ID: Record<string, InfoIlustrasi> = {
  "b0a7e5a0-0000-4000-8000-000000000001": {
    src: "/ilustrasi/cerita-pagi-taman.jpg",
    alt: "Ilustrasi anak menyiram bunga di taman pagi yang cerah",
    nada: "brand",
  },
  "b0a7e5a0-0000-4000-8000-000000000002": {
    src: "/ilustrasi/cerita-layang-layang.jpg",
    alt: "Ilustrasi anak bermain layang-layang merah di lapangan hijau",
    nada: "warm",
  },
  "b0a7e5a0-0000-4000-8000-000000000003": {
    src: "/ilustrasi/cerita-kucing-momo.jpg",
    alt: "Ilustrasi kucing belang lucu bermain bola benang di kebun",
    nada: "warm",
  },
  "b0a7e5a0-0000-4000-8000-000000000004": {
    src: "/ilustrasi/cerita-pasar-nenek.jpg",
    alt: "Ilustrasi anak dan nenek berbelanja sayur segar di pasar pagi",
    nada: "brand",
  },
  "b0a7e5a0-0000-4000-8000-000000000005": {
    src: "/ilustrasi/cerita-pulau-kecil.jpg",
    alt: "Ilustrasi liburan keluarga di pantai pulau kecil berpasir putih",
    nada: "sky",
  },
  "b0a7e5a0-0000-4000-8000-000000000006": {
    src: "/ilustrasi/cerita-lampu-surya.jpg",
    alt: "Ilustrasi anak-anak membaca di balai desa berlampu panel surya",
    nada: "lavender",
  },
  "b0a7e5a0-0000-4000-8000-000000000007": {
    src: "/ilustrasi/cerita-pagi-taman.jpg",
    alt: "Ilustrasi kebun hijau sekolah yang bersih dan terawat",
    nada: "brand",
  },
  "b0a7e5a0-0000-4000-8000-000000000008": {
    src: "/ilustrasi/cerita-pulau-kecil.jpg",
    alt: "Ilustrasi pesisir pantai hijau yang asri dan terjaga",
    nada: "sky",
  },
};

export const KATA_KUNCI_ILUSTRASI: readonly { pola: RegExp; info: InfoIlustrasi }[] = [
  { pola: /taman|bunga|kebun|mangga|buah|pohon/i, info: ILUSTRASI_ID["b0a7e5a0-0000-4000-8000-000000000001"] },
  { pola: /layang|lapangan|main|bermain|angin/i, info: ILUSTRASI_ID["b0a7e5a0-0000-4000-8000-000000000002"] },
  { pola: /momo|manis|kucing|kelinci|hewan|wortel/i, info: ILUSTRASI_ID["b0a7e5a0-0000-4000-8000-000000000003"] },
  { pola: /pasar|nenek|ayah|ibu|belanja|membantu/i, info: ILUSTRASI_ID["b0a7e5a0-0000-4000-8000-000000000004"] },
  { pola: /pulau|pantai|laut|liburan|bakau|pesisir/i, info: ILUSTRASI_ID["b0a7e5a0-0000-4000-8000-000000000005"] },
  { pola: /surya|lampu|desa|sekolah|belajar|malam/i, info: ILUSTRASI_ID["b0a7e5a0-0000-4000-8000-000000000006"] },
  { pola: /sampah|bersih|lingkungan/i, info: ILUSTRASI_ID["b0a7e5a0-0000-4000-8000-000000000007"] },
];

/** Koleksi ilustrasi cerita untuk pemilihan bervariasi secara deterministik pada teks buatan guru. */
export const KOLEKSI_ILUSTRASI_CERITA: readonly InfoIlustrasi[] = [
  ILUSTRASI_ID["b0a7e5a0-0000-4000-8000-000000000001"],
  ILUSTRASI_ID["b0a7e5a0-0000-4000-8000-000000000002"],
  ILUSTRASI_ID["b0a7e5a0-0000-4000-8000-000000000003"],
  ILUSTRASI_ID["b0a7e5a0-0000-4000-8000-000000000004"],
  ILUSTRASI_ID["b0a7e5a0-0000-4000-8000-000000000005"],
  ILUSTRASI_ID["b0a7e5a0-0000-4000-8000-000000000006"],
  {
    src: "/ilustrasi/cerita-umum.jpg",
    alt: "Ilustrasi anak membaca buku cerita di padang rumput",
    nada: "brand",
  },
] as const;

export const NADA_JENJANG: Record<number, NadaCerita> = {
  1: "brand",
  2: "warm",
  3: "sky",
  4: "lavender",
  5: "brand",
  6: "sky",
};

/** Kelas token warna pastel per nada cerita. */
export const GAYA_NADA: Record<NadaCerita, { latar: string; teks: string }> = {
  brand: { latar: "bg-brand-soft", teks: "text-brand-ink" },
  warm: { latar: "bg-warm-soft", teks: "text-warm-ink" },
  sky: { latar: "bg-sky-soft", teks: "text-sky-ink" },
  lavender: { latar: "bg-lavender-soft", teks: "text-lavender-ink" },
};
