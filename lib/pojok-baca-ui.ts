import { KELOMPOK_JENJANG } from "@/constants/pojok-baca";
import { saringBuku } from "@/lib/buku";
import type { Buku } from "@/types/domain";
import type { KelompokJenjang } from "@/types/landing";

const KUNCI_SIMPAN_AWALAN = "lancarbaca:buku-simpan";
const kunciSimpan = (ruang: string) => `${KUNCI_SIMPAN_AWALAN}:${ruang}`;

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

export function bacaBukuSimpan(ruang: string): string[] {
  try {
    const mentah = window.localStorage.getItem(kunciSimpan(ruang));
    if (!mentah) return [];
    const parsed = JSON.parse(mentah) as unknown;
    return Array.isArray(parsed) ? parsed.filter((x): x is string => typeof x === "string") : [];
  } catch {
    return [];
  }
}

export function tulisBukuSimpan(ids: readonly string[], ruang: string): void {
  try {
    window.localStorage.setItem(kunciSimpan(ruang), JSON.stringify(ids));
  } catch {
    // Abaikan galat kuota penyimpanan browser.
  }
}
