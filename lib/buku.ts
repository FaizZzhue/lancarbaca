/** Bagian murni Pojok Baca (F12): sumber buku, pemetaan respons API, validasi, dan saringan. */
import { z } from "zod";

export type SumberBuku = "google_books" | "open_library" | "lets_read";

/** Host tautan dan sampul dibatasi per sumber, supaya siswa hanya diarahkan ke situs yang dikenal. */
export const SUMBER_BUKU: Readonly<Record<SumberBuku, { label: string; host: readonly string[] }>> =
  {
    lets_read: { label: "Let's Read", host: ["letsreadasia.org"] },
    open_library: { label: "Open Library", host: ["openlibrary.org", "archive.org"] },
    google_books: {
      label: "Google Books",
      host: ["books.google.com", "books.google.co.id", "play.google.com"],
    },
  };
const HOST_SAMPUL = ["covers.openlibrary.org", "books.google.com", "books.googleusercontent.com"];
/** Gambar asli Let's Read. Penyimpanan ini dipakai banyak pihak, jadi foldernya ikut diperiksa. */
const SAMPUL_LETS_READ = /^https:\/\/storage\.googleapis\.com\/lets-read-[a-z.-]+\//;

/**
 * "Salin alamat gambar" di Let's Read memberi versi kecil yang terpotong. Lisensinya meminta
 * gambar utuh, jadi alamatnya diganti ke gambar asli yang tercantum di dalamnya.
 */
export function sampulAsli(url: string): string {
  const m = url.match(
    /^https:\/\/letsread-images\.hamropatro\.com\/.*https?:\/\/(storage\.googleapis\.com\/lets-read-.+)$/,
  );
  return m ? `https://${m[1]}` : url;
}
const sampulDiizinkan = (url: string) =>
  hostDiizinkan(url, HOST_SAMPUL) || SAMPUL_LETS_READ.test(url);

export interface Buku {
  id: string;
  judul: string;
  penulis: string | null;
  jenjang_min: number;
  jenjang_maks: number;
  bahasa: string;
  sumber: SumberBuku;
  tautan_baca: string;
  sampul_url: string | null;
  lisensi: string | null;
  deskripsi_singkat: string | null;
}

/** Hasil pencarian, siap ditambahkan setelah admin mengisi jenjang. */
export interface HasilBuku {
  sumber: SumberBuku;
  id_sumber: string;
  judul: string;
  penulis: string | null;
  bahasa: string;
  tautan_baca: string;
  sampul_url: string | null;
  lisensi: string | null;
  deskripsi_singkat: string | null;
}

const BAHASA: Readonly<Record<string, string>> = {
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
const namaBahasa = (kode: string | undefined) => (kode && BAHASA[kode]) || "Lainnya";

const potong = (s: string, n: number) => (s.length > n ? `${s.slice(0, n - 1).trimEnd()}…` : s);
const teks = (v: unknown, n: number): string | null =>
  typeof v === "string" && v.trim() ? potong(v.replace(/\s+/g, " ").trim(), n) : null;
const daftar = (v: unknown): string[] =>
  Array.isArray(v) ? v.filter((x): x is string => typeof x === "string") : [];
const keHttps = (v: unknown) => (typeof v === "string" ? v.replace(/^http:\/\//, "https://") : "");

/** URL https yang host-nya sama dengan, atau subdomain dari, salah satu host yang diizinkan. */
export function hostDiizinkan(url: string, host: readonly string[]): boolean {
  try {
    const u = new URL(url);
    return (
      u.protocol === "https:" && host.some((h) => u.hostname === h || u.hostname.endsWith(`.${h}`))
    );
  } catch {
    return false;
  }
}

/** Respons Google Books `volumes` → hasil pencarian. Hanya buku yang bisa dibaca atau dipratinjau. */
export function petakanGoogleBooks(json: unknown): HasilBuku[] {
  const items = (json as { items?: unknown })?.items;
  if (!Array.isArray(items)) return [];
  return items.flatMap((it): HasilBuku[] => {
    const v = it?.volumeInfo ?? {};
    const akses = it?.accessInfo ?? {};
    const judul = teks(v.title, 200);
    const tautan = keHttps(v.previewLink || v.infoLink);
    if (typeof it?.id !== "string" || !judul || akses.viewability === "NO_PAGES") return [];
    if (!hostDiizinkan(tautan, SUMBER_BUKU.google_books.host) || tautan.length > 500) return [];
    const sampul = keHttps(v.imageLinks?.thumbnail);
    return [
      {
        sumber: "google_books",
        id_sumber: it.id,
        judul,
        penulis: teks(daftar(v.authors).join(", "), 200),
        bahasa: namaBahasa(v.language),
        tautan_baca: tautan,
        sampul_url: sampul && hostDiizinkan(sampul, HOST_SAMPUL) ? sampul : null,
        lisensi: akses.publicDomain === true ? "Domain publik" : null,
        deskripsi_singkat: teks(v.description, 300),
      },
    ];
  });
}

/**
 * Respons Open Library `search.json` → hasil pencarian. Hanya buku berakses publik yang punya
 * pindaian, dan tautannya langsung ke halaman baca di Internet Archive.
 */
export function petakanOpenLibrary(json: unknown): HasilBuku[] {
  const docs = (json as { docs?: unknown })?.docs;
  if (!Array.isArray(docs)) return [];
  return docs.flatMap((d): HasilBuku[] => {
    const judul = teks(d?.title, 200);
    // Id berpola "0000" biasanya hanya bisa dipinjam, dan "librivox" adalah rekaman audio.
    const ia = daftar(d?.ia).find((x) => !/0000|librivox/.test(x));
    if (typeof d?.key !== "string" || !judul || d.ebook_access !== "public" || !ia) return [];
    const bahasa = daftar(d.language);
    return [
      {
        sumber: "open_library",
        id_sumber: d.key.replace("/works/", ""),
        judul,
        penulis: teks(daftar(d.author_name).slice(0, 3).join(", "), 200),
        // Satu karya bisa punya banyak terjemahan; bahasanya baru pasti bila hanya satu.
        bahasa: bahasa.length === 1 ? namaBahasa(bahasa[0]) : "Lainnya",
        tautan_baca: `https://archive.org/details/${encodeURIComponent(ia)}`,
        sampul_url:
          typeof d.cover_i === "number" && d.cover_i > 0
            ? `https://covers.openlibrary.org/b/id/${d.cover_i}-M.jpg`
            : null,
        lisensi: null,
        deskripsi_singkat: null,
      },
    ];
  });
}

export const skemaCari = z.object({
  sumber: z.enum(["google_books", "open_library"]),
  q: z.string().trim().min(2, "Ketik minimal 2 huruf.").max(100, "Kata kunci terlalu panjang."),
});

const jenjang = z.coerce
  .number({ message: "Pilih jenjang." })
  .int()
  .min(1, "Pilih jenjang.")
  .max(6, "Pilih jenjang.");
const opsional = (maks: number, nama: string) =>
  z
    .string()
    .trim()
    .max(maks, `${nama} maksimal ${maks} karakter.`)
    .transform((s) => s || null);

export const skemaBuku = z
  .object({
    judul: z.string().trim().min(1, "Judul wajib diisi.").max(200, "Judul maksimal 200 karakter."),
    penulis: opsional(200, "Penulis"),
    jenjang_min: jenjang,
    jenjang_maks: jenjang,
    bahasa: z.string().trim().min(1, "Bahasa wajib diisi.").max(40, "Bahasa terlalu panjang."),
    sumber: z.enum(["google_books", "open_library", "lets_read"], { message: "Pilih sumber." }),
    id_sumber: opsional(200, "Id sumber"),
    tautan_baca: z
      .string()
      .trim()
      .min(1, "Tautan wajib diisi.")
      .max(500, "Tautan terlalu panjang."),
    sampul_url: opsional(500, "Tautan sampul").transform((s) => s && sampulAsli(s)),
    lisensi: opsional(100, "Lisensi"),
    deskripsi_singkat: opsional(500, "Deskripsi"),
  })
  .superRefine((b, ctx) => {
    if (b.jenjang_min > b.jenjang_maks) {
      ctx.addIssue({
        code: "custom",
        path: ["jenjang_maks"],
        message: "Jenjang akhir tidak boleh di bawah jenjang awal.",
      });
    }
    const s = SUMBER_BUKU[b.sumber];
    if (b.tautan_baca && !hostDiizinkan(b.tautan_baca, s.host)) {
      ctx.addIssue({
        code: "custom",
        path: ["tautan_baca"],
        message: `Tautan harus diawali https:// dan berasal dari ${s.host.join(" atau ")}.`,
      });
    }
    if (b.sampul_url && !sampulDiizinkan(b.sampul_url)) {
      ctx.addIssue({
        code: "custom",
        path: ["sampul_url"],
        message:
          "Salin alamat gambar sampul dari Let's Read, Open Library, atau Google Books. Kosongkan untuk sampul bawaan.",
      });
    }
  });

/** Saring koleksi menurut jenjang dan kata pada judul atau penulis. */
export function saringBuku<
  T extends Pick<Buku, "judul" | "penulis" | "jenjang_min" | "jenjang_maks">,
>(buku: readonly T[], { jenjang, cari }: { jenjang: number | null; cari: string }): T[] {
  const kata = cari.toLowerCase().split(/\s+/).filter(Boolean);
  return buku.filter((b) => {
    if (jenjang && (jenjang < b.jenjang_min || jenjang > b.jenjang_maks)) return false;
    const isi = `${b.judul} ${b.penulis ?? ""}`.toLowerCase();
    return kata.every((k) => isi.includes(k));
  });
}

export const labelJenjang = (min: number, maks: number) =>
  min === maks ? `Kelas ${min}` : `Kelas ${min}–${maks}`;

/** Halaman lisensi Creative Commons untuk teks seperti "CC BY-NC-ND 4.0"; null bila bukan CC. */
export function tautanLisensi(lisensi: string): string | null {
  const m = lisensi.trim().match(/^CC[ -](BY(?:-NC)?(?:-ND|-SA)?)[ -](\d\.\d)$/i);
  return m ? `https://creativecommons.org/licenses/${m[1].toLowerCase()}/${m[2]}/deed.id` : null;
}
