export const BERANDA_APLIKASI = "/dasbor";

/** Awalan rute yang hanya boleh dibuka guru yang sudah masuk. */
export const RUTE_TERLINDUNGI = [
  "/dasbor",
  "/asesmen",
  "/kelas",
  "/siswa",
  "/teks",
  "/pojok-baca/kelola",
  "/sesi",
  "/profil",
] as const;

/** Rute yang tidak perlu dibuka lagi bila sudah masuk. */
export const RUTE_TAMU = ["/masuk", "/daftar"] as const;
