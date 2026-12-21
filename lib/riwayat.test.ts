import { describe, expect, it } from "vitest";
import { ringkasRiwayat } from "./riwayat";

describe("ringkasRiwayat", () => {
  it("mengurutkan sesi dan menghitung perubahan", () => {
    const r = ringkasRiwayat([
      { id: "b", tanggal: "2026-12-10T08:00:00Z", kcpm: 72, akurasi: "91.5", judulTeks: "B" },
      { id: "a", tanggal: "2026-11-10T08:00:00Z", kcpm: 60, akurasi: 88, judulTeks: "A" },
      { id: "c", tanggal: "2026-12-20T08:00:00Z", kcpm: 70, akurasi: 90, judulTeks: null },
    ]);
    expect(r.sesi.map((s) => s.id)).toEqual(["a", "b", "c"]);
    expect(r.sesi[1].akurasi).toBe(91.5);
    expect(r.terakhir).toBe(70);
    expect(r.perubahan).toBe(10);
    expect(r.tertinggi).toBe(72);
  });

  it("satu sesi dan tanpa sesi", () => {
    const satu = ringkasRiwayat([
      { id: "a", tanggal: "2026-11-10T08:00:00Z", kcpm: 60, akurasi: 88, judulTeks: "A" },
    ]);
    expect(satu.perubahan).toBeNull();
    expect(satu.terakhir).toBe(60);
    const kosong = ringkasRiwayat([]);
    expect(kosong).toEqual({ sesi: [], terakhir: null, perubahan: null, tertinggi: null });
  });
});
