import { describe, expect, it } from "vitest";
import { buatCsvRekap, namaFileRekap, selCsv } from "./ekspor";

describe("selCsv", () => {
  it("memformat angka dan teks dengan aman", () => {
    expect(selCsv(92.5)).toBe("92,5");
    expect(selCsv(81)).toBe("81");
    expect(selCsv(null)).toBe("");
    expect(selCsv('Budi "Kecil"')).toBe('"Budi ""Kecil"""');
    expect(selCsv("A;B")).toBe('"A;B"');
    expect(selCsv("=HYPERLINK(1)")).toBe("'=HYPERLINK(1)");
    expect(selCsv("-5")).toBe("'-5");
  });
});

describe("buatCsvRekap", () => {
  it("menyusun rekap dengan blok judul dinamis, sesi terakhir, dan rerata", () => {
    const csv = buatCsvRekap(
      { nama_kelas: "3A", jenjang: 3, target_kcpm: 81, sekolah: "SDN 1 Palembang" },
      [
        { id: "a", nama_panggilan: "Ani", nomor_absen: 1 },
        { id: "b", nama_panggilan: "Budi", nomor_absen: 2 },
      ],
      [
        {
          id: "1",
          siswa_id: "a",
          tanggal: "2026-11-01T03:00:00Z",
          kcpm: 70,
          akurasi: "90",
          judulTeks: "Lama",
        },
        {
          id: "2",
          siswa_id: "a",
          tanggal: "2026-12-20T20:00:00Z",
          kcpm: 85,
          akurasi: "95.5",
          judulTeks: "Baru; Seru",
        },
      ],
      new Date("2026-12-21T05:00:00Z"),
    );
    expect(csv.startsWith("\uFEFFsep=;\r\n")).toBe(true);
    const baris = csv.slice(1).trimEnd().split("\r\n");
    expect(baris).toHaveLength(9);
    expect(baris[0]).toBe("sep=;");
    expect(baris[1]).toBe("Hasil Rekapan LancarBaca");
    expect(baris[2]).toBe("Nama Sekolah;SDN 1 Palembang");
    expect(baris[3]).toBe("Kelas;3A (Jenjang 3)");
    expect(baris[4]).toBe("Tanggal Unduh;2026-12-21");
    expect(baris[5]).toBe("");
    expect(baris[6].split(";")[0]).toBe("No Absen");
    // 20:00 UTC 20 Des = 21 Des WIB
    expect(baris[7]).toBe('1;Ani;2026-12-21;"Baru; Seru";85;95,5;2;78;81;Mencapai target');
    expect(baris[8]).toBe("2;Budi;;;;;0;;81;Belum dinilai");
  });
});

describe("namaFileRekap", () => {
  it("nama file aman", () => {
    expect(namaFileRekap("3A / Pagi", new Date("2026-12-21T05:00:00Z"))).toBe(
      "rekap-kelas-3A-Pagi-2026-12-21.csv",
    );
  });
});
