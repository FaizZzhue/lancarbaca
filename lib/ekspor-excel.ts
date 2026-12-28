import { readFile } from "node:fs/promises";
import path from "node:path";
import ExcelJS from "exceljs";
import {
  CATATAN_LAPORAN_EXCEL,
  JUDUL_LAPORAN_EXCEL,
  KOLOM_EKSPOR,
  LABEL_STATUS_EKSPOR,
  LEBAR_KOLOM_EXCEL,
  NAMA_APLIKASI_EKSPOR,
} from "@/constants/ekspor";
import { ringkasKelas } from "@/lib/dasbor";
import { formatLabelKelas } from "@/lib/level-asesmen";
import type { KelasEkspor, RingkasanKelas, SesiEkspor, SiswaKelas } from "@/types/dasbor";

const fmtTanggalIso = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Jakarta" });
const fmtTanggalPanjang = new Intl.DateTimeFormat("id-ID", {
  day: "numeric",
  month: "long",
  year: "numeric",
  timeZone: "Asia/Jakarta",
});

const BORDER_TIPIS: Partial<ExcelJS.Borders> = {
  top: { style: "thin", color: { argb: "FF1E293B" } },
  left: { style: "thin", color: { argb: "FF1E293B" } },
  bottom: { style: "thin", color: { argb: "FF1E293B" } },
  right: { style: "thin", color: { argb: "FF1E293B" } },
};

async function muatLogoBase64(): Promise<string | null> {
  try {
    const jalur = path.join(process.cwd(), "public", "logo-lancarbaca.png");
    const buf = await readFile(jalur);
    return `data:image/png;base64,${buf.toString("base64")}`;
  } catch {
    return null;
  }
}

function tulisKopLaporan(
  sheet: ExcelJS.Worksheet,
  wb: ExcelJS.Workbook,
  logoBase64: string | null,
  kelas: KelasEkspor,
  tanggal: Date,
) {
  if (logoBase64) {
    const idGambar = wb.addImage({ base64: logoBase64, extension: "png" });
    sheet.addImage(idGambar, { tl: { col: 0.25, row: 0.15 }, ext: { width: 62, height: 62 } });
  }

  const labelKelas = formatLabelKelas(kelas.nama_kelas, kelas.jenjang);
  const namaSekolah = (kelas.sekolah?.trim() || "Sekolah Belum Diatur").toUpperCase();
  const barisKop: { teks: string; ukuran: number; tebal: boolean; warna: string }[] = [
    { teks: NAMA_APLIKASI_EKSPOR, ukuran: 12, tebal: true, warna: "FF2E7D47" },
    { teks: JUDUL_LAPORAN_EXCEL, ukuran: 13, tebal: true, warna: "FF1E293B" },
    { teks: namaSekolah, ukuran: 12, tebal: true, warna: "FF1E293B" },
    { teks: `${labelKelas} · Dicetak ${fmtTanggalPanjang.format(tanggal)}`, ukuran: 10, tebal: false, warna: "FF475569" },
  ];

  barisKop.forEach((item, idx) => {
    const nomorBaris = idx + 1;
    sheet.mergeCells(nomorBaris, 2, nomorBaris, 11);
    const sel = sheet.getCell(nomorBaris, 2);
    sel.value = item.teks;
    sel.font = { name: "Calibri", size: item.ukuran, bold: item.tebal, color: { argb: item.warna } };
    sel.alignment = { horizontal: "center", vertical: "middle" };
    sheet.getRow(nomorBaris).height = idx === 1 ? 22 : 18;
  });

  for (let c = 1; c <= 11; c++) {
    sheet.getCell(4, c).border = { bottom: { style: "double", color: { argb: "FF1E293B" } } };
  }
}

function tulisIdentitasLaporan(
  sheet: ExcelJS.Worksheet,
  kelas: KelasEkspor,
  ringkasan: RingkasanKelas,
  tanggal: Date,
) {
  const info: [string, string][] = [
    ["Nama Sekolah", kelas.sekolah?.trim() || "-"],
    ["Kelas", formatLabelKelas(kelas.nama_kelas, kelas.jenjang)],
    ["Guru / Wali Kelas", kelas.namaGuru?.trim() || "-"],
    ["Target KCPM", kelas.target_kcpm ? `${kelas.target_kcpm} KCPM` : "Belum diatur"],
    ["Cakupan Asesmen", `${ringkasan.sudahDinilai} dari ${ringkasan.jumlahSiswa} siswa (${fmtTanggalPanjang.format(tanggal)})`],
  ];

  info.forEach(([label, nilai], idx) => {
    const r = 6 + idx;
    sheet.mergeCells(r, 1, r, 3);
    sheet.mergeCells(r, 4, r, 7);
    const selLabel = sheet.getCell(r, 1);
    selLabel.value = label;
    selLabel.font = { name: "Calibri", size: 10, bold: true, color: { argb: "FF1E293B" } };
    const selNilai = sheet.getCell(r, 4);
    selNilai.value = `: ${nilai}`;
    selNilai.font = { name: "Calibri", size: 10, color: { argb: "FF1E293B" } };
    sheet.getRow(r).height = 18;
  });
}

function tulisTabelSiswa(
  sheet: ExcelJS.Worksheet,
  kelas: KelasEkspor,
  ringkasan: RingkasanKelas,
  sesi: SesiEkspor[],
): number {
  const judulPerSesi = new Map(sesi.map((s) => [s.id, s.judulTeks]));
  const kcpmPerSiswa = new Map<string, number[]>();
  for (const s of sesi) {
    kcpmPerSiswa.set(s.siswa_id, [...(kcpmPerSiswa.get(s.siswa_id) ?? []), s.kcpm]);
  }

  const barisHeader = 12;
  const header = ["No.", ...KOLOM_EKSPOR];
  const rowHeader = sheet.getRow(barisHeader);
  rowHeader.height = 28;
  header.forEach((teks, idx) => {
    const sel = rowHeader.getCell(idx + 1);
    sel.value = teks;
    sel.font = { name: "Calibri", size: 10, bold: true, color: { argb: "FF1B4332" } };
    sel.fill = { type: "pattern", pattern: "solid", fgColor: { argb: "FFE8F5EC" } };
    sel.alignment = { horizontal: "center", vertical: "middle", wrapText: true };
    sel.border = BORDER_TIPIS;
  });

  let totalSesi = 0;
  const daftarAkurasi: number[] = [];
  const daftarRerata: number[] = [];

  ringkasan.siswa.forEach((s, idx) => {
    const t = s.sesiTerakhir;
    const semua = kcpmPerSiswa.get(s.id) ?? [];
    const rerata = semua.length ? Math.round(semua.reduce((a, b) => a + b, 0) / semua.length) : null;
    totalSesi += s.jumlahSesi;
    if (t) daftarAkurasi.push(t.akurasi);
    if (rerata !== null) daftarRerata.push(rerata);

    const row = sheet.getRow(barisHeader + 1 + idx);
    row.height = 20;
    const nilaiBaris = [
      idx + 1,
      s.nomor_absen ?? "-",
      s.nama_panggilan,
      t ? fmtTanggalIso.format(new Date(t.tanggal)) : "-",
      t ? (judulPerSesi.get(t.id) ?? "Teks sudah dihapus") : "-",
      t ? t.kcpm : "-",
      t ? t.akurasi : "-",
      s.jumlahSesi,
      rerata ?? "-",
      kelas.target_kcpm ?? "-",
      LABEL_STATUS_EKSPOR[s.status],
    ];
    nilaiBaris.forEach((val, colIdx) => {
      const sel = row.getCell(colIdx + 1);
      sel.value = val;
      sel.font = { name: "Calibri", size: 10, color: { argb: "FF1E293B" } };
      sel.alignment = {
        horizontal: colIdx === 2 || colIdx === 4 ? "left" : "center",
        vertical: "middle",
        wrapText: colIdx === 4,
      };
      sel.border = BORDER_TIPIS;
    });
  });

  const barisJumlah = barisHeader + 1 + ringkasan.siswa.length;
  sheet.mergeCells(barisJumlah, 1, barisJumlah, 7);
  sheet.getCell(barisJumlah, 1).value = "Jumlah";
  sheet.getCell(barisJumlah, 8).value = totalSesi;
  sheet.getRow(barisJumlah).height = 20;
  for (let c = 1; c <= 11; c++) {
    const sel = sheet.getCell(barisJumlah, c);
    sel.font = { name: "Calibri", size: 10, bold: true, color: { argb: "FF1E293B" } };
    sel.fill = { type: "pattern", pattern: "solid", fgColor: { argb: "FFF8FAFC" } };
    sel.alignment = { horizontal: "center", vertical: "middle" };
    sel.border = BORDER_TIPIS;
  }

  const barisRerata = barisJumlah + 1;
  const rerataAkurasi = daftarAkurasi.length
    ? Math.round((daftarAkurasi.reduce((a, b) => a + b, 0) / daftarAkurasi.length) * 10) / 10
    : "-";
  const rerataKcpm = daftarRerata.length
    ? Math.round(daftarRerata.reduce((a, b) => a + b, 0) / daftarRerata.length)
    : "-";

  sheet.mergeCells(barisRerata, 1, barisRerata, 5);
  sheet.getCell(barisRerata, 1).value = "Rata-Rata";
  sheet.getCell(barisRerata, 6).value = ringkasan.rerataKcpm ?? "-";
  sheet.getCell(barisRerata, 7).value = rerataAkurasi;
  sheet.getCell(barisRerata, 9).value = rerataKcpm;
  sheet.getRow(barisRerata).height = 20;
  for (let c = 1; c <= 11; c++) {
    const sel = sheet.getCell(barisRerata, c);
    sel.font = { name: "Calibri", size: 10, bold: true, color: { argb: "FF1E293B" } };
    sel.fill = { type: "pattern", pattern: "solid", fgColor: { argb: "FFF8FAFC" } };
    sel.alignment = { horizontal: "center", vertical: "middle" };
    sel.border = BORDER_TIPIS;
  }

  return barisRerata;
}

function tulisCatatanDanTandaTangan(
  sheet: ExcelJS.Worksheet,
  barisAkhirTabel: number,
  kelas: KelasEkspor,
  tanggal: Date,
) {
  const mulai = barisAkhirTabel + 2;
  sheet.mergeCells(mulai, 1, mulai, 6);
  const selJudulCatatan = sheet.getCell(mulai, 1);
  selJudulCatatan.value = "Catatan:";
  selJudulCatatan.font = { name: "Calibri", size: 10, bold: true, italic: true, color: { argb: "FF1E293B" } };

  CATATAN_LAPORAN_EXCEL.forEach((teks, idx) => {
    const r = mulai + 1 + idx;
    sheet.mergeCells(r, 1, r, 6);
    const sel = sheet.getCell(r, 1);
    sel.value = teks;
    sel.font = { name: "Calibri", size: 9.5, color: { argb: "FF475569" } };
  });

  const ttdBaris: [number, string, boolean][] = [
    [mulai, fmtTanggalPanjang.format(tanggal), false],
    [mulai + 1, "Mengetahui,", false],
    [mulai + 2, "Guru / Wali Kelas", false],
    [mulai + 6, kelas.namaGuru?.trim() || "___________________________", true],
  ];
  ttdBaris.forEach(([r, teks, tebal]) => {
    sheet.mergeCells(r, 9, r, 11);
    const sel = sheet.getCell(r, 9);
    sel.value = teks;
    sel.font = { name: "Calibri", size: 10, bold: tebal, underline: tebal, color: { argb: "FF1E293B" } };
    sel.alignment = { horizontal: "center", vertical: "middle" };
  });
}

/** Buat file Excel (.xlsx) rekap kelas berformat laporan resmi dengan logo LancarBaca. */
export async function buatExcelRekap(
  kelas: KelasEkspor,
  siswa: SiswaKelas[],
  sesi: SesiEkspor[],
  tanggal = new Date(),
): Promise<Buffer> {
  const wb = new ExcelJS.Workbook();
  wb.creator = NAMA_APLIKASI_EKSPOR;
  wb.created = tanggal;

  const sheet = wb.addWorksheet("Rekap Asesmen", {
    pageSetup: {
      paperSize: 9,
      orientation: "landscape",
      fitToPage: true,
      fitToWidth: 1,
      fitToHeight: 0,
    },
  });
  sheet.columns = LEBAR_KOLOM_EXCEL.map((width) => ({ width }));

  const ringkasan = ringkasKelas(siswa, sesi, kelas.target_kcpm);
  const logoBase64 = await muatLogoBase64();

  tulisKopLaporan(sheet, wb, logoBase64, kelas, tanggal);
  tulisIdentitasLaporan(sheet, kelas, ringkasan, tanggal);
  const barisAkhirTabel = tulisTabelSiswa(sheet, kelas, ringkasan, sesi);
  tulisCatatanDanTandaTangan(sheet, barisAkhirTabel, kelas, tanggal);

  const arrayBuffer = await wb.xlsx.writeBuffer();
  return Buffer.from(arrayBuffer);
}

export function namaFileExcelRekap(namaKelas: string, tanggal = new Date()): string {
  const aman =
    namaKelas
      .normalize("NFKD")
      .replace(/[^\w-]+/g, "-")
      .replace(/^-+|-+$/g, "") || "kelas";
  return `rekap-lancarbaca-${aman}-${fmtTanggalIso.format(tanggal)}.xlsx`;
}
