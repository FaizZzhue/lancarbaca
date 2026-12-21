/**
 * Hasil sesi yang belum disimpan, dititipkan di sessionStorage antara halaman sesi
 * dan halaman hasil. Skor TIDAK disimpan di sini: halaman hasil menghitungnya dari
 * transkrip, dan server menghitung ulang saat Simpan.
 */
export interface SesiDraft {
  kelasId: string;
  siswaId: string;
  namaSiswa: string;
  teksId: string;
  judulTeks: string;
  isiTeks: string;
  targetKcpm: number | null;
  transkrip: string;
  durasiDetik: number;
  dibuatPada: string;
}

const KUNCI = "lancarbaca:sesi-draft";

export function simpanDraft(draft: SesiDraft) {
  sessionStorage.setItem(KUNCI, JSON.stringify(draft));
}

export function bacaDraft(): SesiDraft | null {
  try {
    const raw = sessionStorage.getItem(KUNCI);
    return raw ? (JSON.parse(raw) as SesiDraft) : null;
  } catch {
    return null;
  }
}

export function hapusDraft() {
  sessionStorage.removeItem(KUNCI);
}
