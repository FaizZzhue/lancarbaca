import { JUDUL_REKAP_EKSPOR, KOLOM_EKSPOR, LABEL_STATUS_EKSPOR } from "@/constants/ekspor";
import { ringkasKelas } from "@/lib/dasbor";
import type { KelasEkspor, SesiEkspor, SiswaKelas } from "@/types/dasbor";

const PEMISAH = ";";
const BOM = "\uFEFF";
const fmtTanggal = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Jakarta" });

/** Satu sel CSV: tanda kutip bila perlu, dan cegah teks dibaca sebagai rumus. */
export function selCsv(nilai: string | number | null | undefined): string {
  if (nilai == null) return "";
  let s = typeof nilai === "number" ? String(nilai).replace(".", ",") : nilai;
  if (typeof nilai === "string" && /^[=+\-@\t\r]/.test(s)) s = `'${s}`;
  return /[";\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}

export function buatCsvRekap(
  kelas: KelasEkspor,
  siswa: SiswaKelas[],
  sesi: SesiEkspor[],
  tanggalUnduh = new Date(),
): string {
  const r = ringkasKelas(siswa, sesi, kelas.target_kcpm);
  const judulPerSesi = new Map(sesi.map((s) => [s.id, s.judulTeks]));
  const kcpmPerSiswa = new Map<string, number[]>();
  for (const s of sesi)
    kcpmPerSiswa.set(s.siswa_id, [...(kcpmPerSiswa.get(s.siswa_id) ?? []), s.kcpm]);

  const namaSekolah = kelas.sekolah?.trim() || "-";
  const infoKelas = `${kelas.nama_kelas} (Jenjang ${kelas.jenjang})`;
  const kepalaLaporan: (string | number | null)[][] = [
    [JUDUL_REKAP_EKSPOR],
    ["Nama Sekolah", namaSekolah],
    ["Kelas", infoKelas],
    ["Tanggal Unduh", fmtTanggal.format(tanggalUnduh)],
    [],
  ];

  const baris = r.siswa.map((s) => {
    const t = s.sesiTerakhir;
    const semua = kcpmPerSiswa.get(s.id) ?? [];
    const rerata = semua.length ? Math.round(semua.reduce((a, b) => a + b, 0) / semua.length) : null;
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
      LABEL_STATUS_EKSPOR[s.status],
    ];
  });

  return (
    BOM +
    `sep=${PEMISAH}\r\n` +
    [...kepalaLaporan, [...KOLOM_EKSPOR], ...baris]
      .map((b) => b.map(selCsv).join(PEMISAH))
      .join("\r\n") +
    "\r\n"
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
