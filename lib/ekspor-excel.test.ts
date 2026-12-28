import ExcelJS from "exceljs";
import { describe, expect, it } from "vitest";
import { buatExcelRekap, namaFileExcelRekap } from "./ekspor-excel";

describe("buatExcelRekap", () => {
  it("menghasilkan workbook xlsx terformat dengan kop LancarBaca, sekolah, kelas, dan tabel siswa", async () => {
    const buffer = await buatExcelRekap(
      {
        nama_kelas: "1c",
        jenjang: 1,
        target_kcpm: 45,
        sekolah: "SD Negeri 1 Palembang",
        namaGuru: "Wasilah",
      },
      [
        { id: "a", nama_panggilan: "Meisya", nomor_absen: 1 },
        { id: "b", nama_panggilan: "Aziza", nomor_absen: 2 },
      ],
      [
        {
          id: "1",
          siswa_id: "a",
          tanggal: "2026-12-24T05:00:00Z",
          kcpm: 48,
          akurasi: "92.5",
          judulTeks: "Pagi di Taman",
        },
      ],
      new Date("2026-12-28T05:00:00Z"),
    );

    const wb = new ExcelJS.Workbook();
    await wb.xlsx.load(buffer as unknown as Parameters<typeof wb.xlsx.load>[0]);
    const sheet = wb.getWorksheet("Rekap Asesmen");
    expect(sheet).toBeDefined();
    expect(sheet?.getCell("B1").value).toBe("LancarBaca");
    expect(sheet?.getCell("B2").value).toBe("REKAPITULASI LAPORAN HASIL ASESMEN MEMBACA");
    expect(sheet?.getCell("B3").value).toBe("SD NEGERI 1 PALEMBANG");
    expect(sheet?.getCell("D6").value).toBe(": SD Negeri 1 Palembang");
    expect(sheet?.getCell("D7").value).toBe(": Kelas 1c");
    expect(sheet?.getCell("D8").value).toBe(": Wasilah");
    expect(sheet?.getCell("C13").value).toBe("Meisya");
    expect(sheet?.getCell("K13").value).toBe("Mencapai target");
    expect(sheet?.getCell("A15").value).toBe("Jumlah");
    expect(sheet?.getCell("A16").value).toBe("Rata-Rata");
  });
});

describe("namaFileExcelRekap", () => {
  it("menghasilkan nama file xlsx yang aman", () => {
    expect(namaFileExcelRekap("1c / Pagi", new Date("2026-12-28T05:00:00Z"))).toBe(
      "rekap-lancarbaca-1c-Pagi-2026-12-28.xlsx",
    );
  });
});
