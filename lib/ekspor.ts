/**
 * Rekap kelas dalam CSV (F9). Format mengikuti pengaturan regional Indonesia di Excel:
 * pemisah kolom titik koma, desimal koma, dan BOM UTF-8 agar huruf terbaca benar.
 */
import { ringkasKelas, type SesiRingkas, type SiswaKelas } from "./dasbor";

export interface SesiEkspor extends SesiRingkas {
  judulTeks: string | null;
}

export interface KelasEkspor {
  nama_kelas: string;
  jenjang: number;
  target_kcpm: number | null;
}

const PEMISAH = ";";
const BOM = "\uFEFF";
const LABEL_STATUS = {
  capai: "Mencapai target",
  bawah: "Di bawah target",
  "tanpa-target": "Tanpa target",
  "belum-dinilai": "Belum dinilai",
} as const;

export const KOLOM_EKSPOR = [
  "No absen",
  "Nama",
  "Tanggal sesi terakhir",
  "Teks sesi terakhir",
  "KCPM terakhir",
  "Akurasi terakhir (%)",
  "Jumlah sesi",
  "Rerata KCPM",
  "Target KCPM",
  "Status",
] as const;

const fmtTanggal = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Jakarta" }); // yyyy-mm-dd

/** Satu sel CSV: tanda kutip bila perlu, dan cegah teks dibaca sebagai rumus. */
export function selCsv(nilai: string | number | null | undefined): string {
  if (nilai == null) return "";
  let s = typeof nilai === "number" ? String(nilai).replace(".", ",") : nilai;
  if (typeof nilai === "string" && /^[=+\-@\t\r]/.test(s)) s = `'${s}`;
  return /[";\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}

export function buatCsvRekap(kelas: KelasEkspor, siswa: SiswaKelas[], sesi: SesiEkspor[]): string {
  const r = ringkasKelas(siswa, sesi, kelas.target_kcpm);
  const judulPerSesi = new Map(sesi.map((s) => [s.id, s.judulTeks]));
  const kcpmPerSiswa = new Map<string, number[]>();
  for (const s of sesi)
    kcpmPerSiswa.set(s.siswa_id, [...(kcpmPerSiswa.get(s.siswa_id) ?? []), s.kcpm]);

  const baris = r.siswa.map((s) => {
    const t = s.sesiTerakhir;
    const semua = kcpmPerSiswa.get(s.id) ?? [];
    const rerata = semua.length
      ? Math.round(semua.reduce((a, b) => a + b, 0) / semua.length)
      : null;
    return [
      s.nomor_absen,
      s.nama_panggilan,
      t ? fmtTanggal.format(new Date(t.tanggal)) : null,
      t ? (judulPerSesi.get(t.id) ?? "Teks sudah dihapus") : null,
      t?.kcpm,
      t?.akurasi,
      s.jumlahSesi,
      rerata,
      kelas.target_kcpm,
      LABEL_STATUS[s.status],
    ];
  });

  return (
    BOM + [KOLOM_EKSPOR, ...baris].map((b) => b.map(selCsv).join(PEMISAH)).join("\r\n") + "\r\n"
  );
}

export function namaFileRekap(namaKelas: string, tanggal = new Date()): string {
  const aman =
    namaKelas
      .normalize("NFKD")
      .replace(/[^\w-]+/g, "-")
      .replace(/^-+|-+$/g, "") || "kelas";
  return `rekap-kelas-${aman}-${fmtTanggal.format(tanggal)}.csv`;
}
