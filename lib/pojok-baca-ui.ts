import { saringBuku, type Buku } from "@/lib/buku";

const KUNCI_SIMPAN = "lancarbaca:buku-simpan";

export interface KelompokJenjang {
  id: "semua" | "awal" | "menengah" | "lanjut";
  judul: string;
  subjudul: string;
  jenjangList: readonly number[];
  gambar: string;
  latar: string;
  teks: string;
}

export const KELOMPOK_JENJANG: readonly KelompokJenjang[] = [
  { id: "semua", judul: "Semua Cerita", subjudul: "Seluruh koleksi gratis", jenjangList: [1, 2, 3, 4, 5, 6], gambar: "/ilustrasi/cerita-umum.jpg", latar: "bg-brand-soft", teks: "text-brand-ink" },
  { id: "awal", judul: "Kelas 1–2", subjudul: "Kalimat pendek & ceria", jenjangList: [1, 2], gambar: "/ilustrasi/cerita-pagi-taman.jpg", latar: "bg-warm-soft", teks: "text-warm-ink" },
  { id: "menengah", judul: "Kelas 3–4", subjudul: "Petualangan & sains seru", jenjangList: [3, 4], gambar: "/ilustrasi/cerita-pulau-kecil.jpg", latar: "bg-sky-soft", teks: "text-sky-ink" },
  { id: "lanjut", judul: "Kelas 5–6", subjudul: "Kisah inspiratif panjang", jenjangList: [5, 6], gambar: "/ilustrasi/cerita-lampu-surya.jpg", latar: "bg-lavender-soft", teks: "text-lavender-ink" },
] as const;

export function kelompokDariJenjang(jenjang: number | null): KelompokJenjang["id"] {
  if (!jenjang) return "semua";
  if (jenjang <= 2) return "awal";
  if (jenjang <= 4) return "menengah";
  return "lanjut";
}

export function hitungBukuKelompok(semua: readonly Buku[], kelompok: KelompokJenjang): number {
  if (kelompok.id === "semua") return semua.length;
  return semua.filter((b) => kelompok.jenjangList.some((j) => j >= b.jenjang_min && j <= b.jenjang_maks)).length;
}

export function saringKoleksiTampil(
  semua: readonly Buku[],
  opsi: { kelompok: KelompokJenjang["id"]; jenjangSpesifik: number | null; cari: string; hanyaSimpan: boolean; simpanIds: readonly string[] },
): Buku[] {
  const berdasarCari = saringBuku(semua, { jenjang: opsi.jenjangSpesifik, cari: opsi.cari.trim() });
  const k = KELOMPOK_JENJANG.find((x) => x.id === opsi.kelompok);
  const berdasarKelompok =
    !opsi.jenjangSpesifik && k && k.id !== "semua"
      ? berdasarCari.filter((b) => k.jenjangList.some((j) => j >= b.jenjang_min && j <= b.jenjang_maks))
      : berdasarCari;
  return opsi.hanyaSimpan ? berdasarKelompok.filter((b) => opsi.simpanIds.includes(b.id)) : berdasarKelompok;
}

export function bacaBukuSimpan(): string[] {
  try {
    const mentah = window.localStorage.getItem(KUNCI_SIMPAN);
    if (!mentah) return [];
    const parsed = JSON.parse(mentah) as unknown;
    return Array.isArray(parsed) ? parsed.filter((x): x is string => typeof x === "string") : [];
  } catch {
    return [];
  }
}

export function tulisBukuSimpan(ids: readonly string[]): void {
  try {
    window.localStorage.setItem(KUNCI_SIMPAN, JSON.stringify(ids));
  } catch {
    // Abaikan galat kuota penyimpanan peramban.
  }
}
