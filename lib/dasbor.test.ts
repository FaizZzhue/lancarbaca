import { describe, expect, it } from "vitest";
import { ringkasKelas, sumbuKcpm } from "./dasbor";

const siswa = [
  { id: "a", nama_panggilan: "Ani", nomor_absen: 1 },
  { id: "b", nama_panggilan: "Budi", nomor_absen: 2 },
  { id: "c", nama_panggilan: "Citra", nomor_absen: 3 },
];
const sesi = [
  { id: "1", siswa_id: "a", tanggal: "2026-11-01T08:00:00Z", kcpm: 60, akurasi: "90.0" },
  { id: "2", siswa_id: "a", tanggal: "2026-12-01T08:00:00Z", kcpm: 85, akurasi: "95.5" },
  { id: "3", siswa_id: "b", tanggal: "2026-12-02T08:00:00Z", kcpm: 70, akurasi: 88 },
];

describe("ringkasKelas", () => {
  it("memakai sesi terakhir tiap siswa", () => {
    const r = ringkasKelas(siswa, sesi, 81);
    expect(r.jumlahSiswa).toBe(3);
    expect(r.sudahDinilai).toBe(2);
    expect(r.rerataKcpm).toBe(78); // (85 + 70) / 2 = 77,5 → 78
    expect(r.diBawahTarget).toBe(1);
    expect(r.siswa.map((s) => s.status)).toEqual(["capai", "bawah", "belum-dinilai"]);
    expect(r.siswa[0].sesiTerakhir).toMatchObject({ kcpm: 85, akurasi: 95.5 });
    expect(r.siswa[0].jumlahSesi).toBe(2);
  });

  it("tanpa target dan tanpa sesi", () => {
    const r = ringkasKelas(siswa, [], null);
    expect(r.rerataKcpm).toBeNull();
    expect(r.diBawahTarget).toBeNull();
    expect(r.siswa.every((s) => s.status === "belum-dinilai")).toBe(true);
  });
});

describe("sumbuKcpm", () => {
  it("garis sumbu bulat", () => {
    expect(sumbuKcpm(111)).toEqual({ batas: 140, ticks: [0, 20, 40, 60, 80, 100, 120, 140] });
    expect(sumbuKcpm(0).ticks).toEqual([0, 20]);
    expect(sumbuKcpm(170).ticks).toEqual([0, 40, 80, 120, 160, 200]);
  });
});
