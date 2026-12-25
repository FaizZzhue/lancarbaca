import { BAHASA_BUKU, HOST_SAMPUL, SUMBER_BUKU } from "@/constants/buku";
import type { Buku, HasilBuku } from "@/types/domain";

const namaBahasa = (kode: string | undefined) => (kode && BAHASA_BUKU[kode]) || "Lainnya";
const potong = (s: string, n: number) => (s.length > n ? `${s.slice(0, n - 1).trimEnd()}…` : s);
const teks = (v: unknown, n: number): string | null =>
  typeof v === "string" && v.trim() ? potong(v.replace(/\s+/g, " ").trim(), n) : null;
const daftar = (v: unknown): string[] =>
  Array.isArray(v) ? v.filter((x): x is string => typeof x === "string") : [];
const keHttps = (v: unknown) => (typeof v === "string" ? v.replace(/^http:\/\//, "https://") : "");

/** Ganti alamat gambar thumbnail Let's Read ke gambar asli agar sesuai lisensi. */
export function sampulAsli(url: string): string {
  const m = url.match(
    /^https:\/\/letsread-images\.hamropatro\.com\/.*https?:\/\/(storage\.googleapis\.com\/lets-read-.+)$/,
  );
  return m ? `https://${m[1]}` : url;
}

/** URL https yang host-nya sama dengan, atau subdomain dari, salah satu host yang diizinkan. */
export function hostDiizinkan(url: string, host: readonly string[]): boolean {
  try {
    const u = new URL(url);
    return u.protocol === "https:" && host.some((h) => u.hostname === h || u.hostname.endsWith(`.${h}`));
  } catch {
    return false;
  }
}

/** Respons Google Books `volumes` → hasil pencarian. */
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

/** Respons Open Library `search.json` → hasil pencarian buku publik. */
export function petakanOpenLibrary(json: unknown): HasilBuku[] {
  const docs = (json as { docs?: unknown })?.docs;
  if (!Array.isArray(docs)) return [];
  return docs.flatMap((d): HasilBuku[] => {
    const judul = teks(d?.title, 200);
    const ia = daftar(d?.ia).find((x) => !/0000|librivox/.test(x));
    if (typeof d?.key !== "string" || !judul || d.ebook_access !== "public" || !ia) return [];
    const bahasa = daftar(d.language);
    return [
      {
        sumber: "open_library",
        id_sumber: d.key.replace("/works/", ""),
        judul,
        penulis: teks(daftar(d.author_name).slice(0, 3).join(", "), 200),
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

/** Saring koleksi menurut jenjang dan kata pada judul atau penulis. */
export function saringBuku<T extends Pick<Buku, "judul" | "penulis" | "jenjang_min" | "jenjang_maks">>(
  buku: readonly T[],
  { jenjang, cari }: { jenjang: number | null; cari: string },
): T[] {
  const kata = cari.toLowerCase().split(/\s+/).filter(Boolean);
  return buku.filter((b) => {
    if (jenjang && (jenjang < b.jenjang_min || jenjang > b.jenjang_maks)) return false;
    const isi = `${b.judul} ${b.penulis ?? ""}`.toLowerCase();
    return kata.every((k) => isi.includes(k));
  });
}

export function labelJenjang(min: number, maks: number): string {
  return min === maks ? `Kelas ${min}` : `Kelas ${min}–${maks}`;
}

/** Halaman lisensi Creative Commons untuk teks seperti "CC BY-NC-ND 4.0"; null bila bukan CC. */
export function tautanLisensi(lisensi: string): string | null {
  const m = lisensi.trim().match(/^CC[ -](BY(?:-NC)?(?:-ND|-SA)?)[ -](\d\.\d)$/i);
  return m ? `https://creativecommons.org/licenses/${m[1].toLowerCase()}/${m[2]}/deed.id` : null;
}
