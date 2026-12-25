import type { SumberBuku } from "@/types/domain";

/** Host tautan dan sampul dibatasi per sumber agar siswa hanya diarahkan ke situs yang dikenal. */
export const SUMBER_BUKU: Readonly<Record<SumberBuku, { label: string; host: readonly string[] }>> = {
  lets_read: { label: "Let's Read", host: ["letsreadasia.org"] },
  open_library: { label: "Open Library", host: ["openlibrary.org", "archive.org"] },
  google_books: {
    label: "Google Books",
    host: ["books.google.com", "books.google.co.id", "play.google.com"],
  },
};

export const HOST_SAMPUL = [
  "covers.openlibrary.org",
  "books.google.com",
  "books.googleusercontent.com",
] as const;

export const SAMPUL_LETS_READ = /^https:\/\/storage\.googleapis\.com\/lets-read-[a-z.-]+\//;

export const BAHASA_BUKU: Readonly<Record<string, string>> = {
  id: "Indonesia",
  ind: "Indonesia",
  en: "Inggris",
  eng: "Inggris",
  jv: "Jawa",
  jav: "Jawa",
  su: "Sunda",
  sun: "Sunda",
  ms: "Melayu",
  may: "Melayu",
};
