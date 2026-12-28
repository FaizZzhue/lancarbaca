import { describe, expect, it } from "vitest";
import { formatLabelKelas, susunLevelBacaanSiswa } from "@/lib/level-asesmen";
import type { TeksRingkas } from "@/types/domain";

const CONTOH_TEKS: TeksRingkas[] = [
  { id: "t1", judul: "Latihan: Pagi di Taman", jenjang: 1, isi: "isi 1", jumlah_kata: 43, dibuat_oleh: null },
  { id: "t2", judul: "Manis Hilang", jenjang: 1, isi: "isi 2", jumlah_kata: 67, dibuat_oleh: null },
  { id: "t3", judul: "Latihan: Layang-Layang Raka", jenjang: 2, isi: "isi 3", jumlah_kata: 55, dibuat_oleh: null },
  { id: "t4", judul: "Ke Pasar Bersama Nenek", jenjang: 2, isi: "isi 4", jumlah_kata: 88, dibuat_oleh: null },
];

describe("formatLabelKelas", () => {
  it("menghapus duplikasi angka kelas pada label dropdown", () => {
    expect(formatLabelKelas("1", 1)).toBe("Kelas 1");
    expect(formatLabelKelas("5", 5)).toBe("Kelas 5");
    expect(formatLabelKelas("1c", 1)).toBe("Kelas 1c");
    expect(formatLabelKelas("Kelas 1A", 1)).toBe("Kelas 1A");
  });
});

describe("susunLevelBacaanSiswa", () => {
  it("memfilter cerita secara ketat sesuai jenjang kelas dan membersihkan awalan Latihan", () => {
    const peta = susunLevelBacaanSiswa("s1", CONTOH_TEKS, 1, 45, []);
    expect(peta.levels).toHaveLength(2);
    expect(peta.levels.map((l) => l.teks.jenjang)).toEqual([1, 1]);
    expect(peta.levels[0].teks.judul).toBe("Pagi di Taman");
    expect(peta.levels[0].terkunci).toBe(false);
    expect(peta.levels[1].terkunci).toBe(true);
  });

  it("membuka level berikutnya hanya bila level sebelumnya meraih minimal 2 bintang (selaras dengan layar perayaan)", () => {
    const belumLulus = susunLevelBacaanSiswa("s1", CONTOH_TEKS, 1, 45, [
      { id: "r1", tanggal: "2026-12-27T08:00:00Z", siswa_id: "s1", teks_id: "t1", kcpm: 74, akurasi: 88 },
    ]);
    expect(belumLulus.levels[0].bintang).toBe(1);
    expect(belumLulus.levels[1].terkunci).toBe(true);
    expect(belumLulus.levelBerikutnya?.level).toBe(1);

    const lulusLv1 = susunLevelBacaanSiswa("s1", CONTOH_TEKS, 1, 45, [
      { id: "r1", tanggal: "2026-12-27T08:00:00Z", siswa_id: "s1", teks_id: "t1", kcpm: 40, akurasi: 90 },
    ]);
    expect(lulusLv1.levels[0].bintang).toBe(2);
    expect(lulusLv1.levels[1].terkunci).toBe(false);
    expect(lulusLv1.levelBerikutnya?.level).toBe(2);
  });

  it("menempatkan cerita baru guru di level berikutnya tanpa menggeser level yang sudah lulus", () => {
    const teksDenganCustom: TeksRingkas[] = [
      ...CONTOH_TEKS,
      {
        id: "c1",
        judul: "Kelinci Kecil",
        jenjang: 1,
        isi: "isi",
        jumlah_kata: 76,
        dibuat_oleh: "guru-1",
        created_at: "2026-12-25T08:00:00Z",
      },
      {
        id: "c2",
        judul: "Pergi ke Sekolah",
        jenjang: 1,
        isi: "isi",
        jumlah_kata: 58,
        dibuat_oleh: "guru-1",
        created_at: "2026-12-27T08:00:00Z",
      },
    ];
    const peta = susunLevelBacaanSiswa("s1", teksDenganCustom, 1, 45, [
      { id: "r1", tanggal: "2026-12-25T09:00:00Z", siswa_id: "s1", teks_id: "t1", kcpm: 40, akurasi: 92 },
      { id: "r2", tanggal: "2026-12-26T09:00:00Z", siswa_id: "s1", teks_id: "t2", kcpm: 45, akurasi: 90 },
      { id: "r3", tanggal: "2026-12-27T09:00:00Z", siswa_id: "s1", teks_id: "c1", kcpm: 50, akurasi: 91 },
    ]);
    expect(peta.levels.map((l) => l.teks.id)).toEqual(["t1", "t2", "c1", "c2"]);
    expect(peta.levels[0].bintang).toBe(2);
    expect(peta.levels[1].bintang).toBe(2);
    expect(peta.levels[2].bintang).toBe(2);
    expect(peta.levels[3].bintang).toBe(0);
    expect(peta.levels[3].terkunci).toBe(false);
  });
});
