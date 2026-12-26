import { describe, expect, it } from "vitest";
import { susunLevelBacaanSiswa } from "@/lib/level-asesmen";
import type { TeksRingkas } from "@/types/domain";

const CONTOH_TEKS: TeksRingkas[] = [
  { id: "t1", judul: "Latihan: Pagi di Taman", jenjang: 1, isi: "isi 1", jumlah_kata: 43, dibuat_oleh: null },
  { id: "t2", judul: "Manis Hilang", jenjang: 1, isi: "isi 2", jumlah_kata: 67, dibuat_oleh: null },
  { id: "t3", judul: "Latihan: Layang-Layang Raka", jenjang: 2, isi: "isi 3", jumlah_kata: 55, dibuat_oleh: null },
  { id: "t4", judul: "Ke Pasar Bersama Nenek", jenjang: 2, isi: "isi 4", jumlah_kata: 88, dibuat_oleh: null },
];

describe("susunLevelBacaanSiswa", () => {
  it("memfilter cerita secara ketat sesuai jenjang kelas dan membersihkan awalan Latihan", () => {
    const peta = susunLevelBacaanSiswa("s1", CONTOH_TEKS, 1, 45, []);
    expect(peta.levels).toHaveLength(2);
    expect(peta.levels.map((l) => l.teks.jenjang)).toEqual([1, 1]);
    expect(peta.levels[0].teks.judul).toBe("Pagi di Taman");
    expect(peta.levels[0].terkunci).toBe(false);
    expect(peta.levels[1].terkunci).toBe(true);
  });

  it("membuka level berikutnya hanya bila level sebelumnya meraih minimal 2 bintang", () => {
    const belumLulus = susunLevelBacaanSiswa("s1", CONTOH_TEKS, 1, 45, [
      { siswa_id: "s1", teks_id: "t1", kcpm: 30, akurasi: 60 },
    ]);
    expect(belumLulus.levels[0].bintang).toBe(1);
    expect(belumLulus.levels[1].terkunci).toBe(true);
    expect(belumLulus.levelBerikutnya?.level).toBe(1);

    const lulusLv1 = susunLevelBacaanSiswa("s1", CONTOH_TEKS, 1, 45, [
      { siswa_id: "s1", teks_id: "t1", kcpm: 40, akurasi: 80 },
    ]);
    expect(lulusLv1.levels[0].bintang).toBe(2);
    expect(lulusLv1.levels[1].terkunci).toBe(false);
    expect(lulusLv1.levelBerikutnya?.level).toBe(2);
  });
});
