import { describe, expect, it } from "vitest";
import { bintangKelas, bintangPerSesi, hitungBintang, hitungLencana, palingBerkembang, susunPerayaan } from "./gamifikasi";
import type { SesiSkor } from "@/types/gamifikasi";

/** Riwayat harian mulai 1 Desember 2026 dari daftar KCPM. */
const riwayat = (kcpm: number[], akurasi: number | number[] = 80): SesiSkor[] =>
  kcpm.map((k, i) => ({
    id: `s${i + 1}`,
    tanggal: `2026-12-${String(i + 1).padStart(2, "0")}T02:00:00+00:00`,
    kcpm: k,
    akurasi: Array.isArray(akurasi) ? akurasi[i] : akurasi,
  }));
const kode = (r: SesiSkor[], target: number | null = null) =>
  hitungLencana(r, target).map((l) => l.kode);

describe("hitungBintang", () => {
  it("sesi pertama: bintang kedua dari akurasi, batas tepat 90%", () => {
    expect(hitungBintang({ kcpm: 40, akurasi: 89.9 }, null)).toBe(1);
    expect(hitungBintang({ kcpm: 40, akurasi: 90 }, null)).toBe(2);
    expect(hitungBintang({ kcpm: 40, akurasi: 95 }, null)).toBe(3);
  });

  it("KCPM naik, sama, dan turun", () => {
    expect(hitungBintang({ kcpm: 61, akurasi: 80 }, { kcpm: 60 })).toBe(2);
    expect(hitungBintang({ kcpm: 60, akurasi: 80 }, { kcpm: 60 })).toBe(1);
    expect(hitungBintang({ kcpm: 59, akurasi: 80 }, { kcpm: 60 })).toBe(1);
  });

  it("akurasi 90% tidak memberi bintang setelah sesi pertama", () => {
    expect(hitungBintang({ kcpm: 60, akurasi: 90 }, { kcpm: 60 })).toBe(1);
  });

  it("batas akurasi tepat 95%, termasuk angka berbentuk teks dari basis data", () => {
    expect(hitungBintang({ kcpm: 50, akurasi: "94.9" }, { kcpm: 60 })).toBe(1);
    expect(hitungBintang({ kcpm: 50, akurasi: "95.0" }, { kcpm: 60 })).toBe(2);
    expect(hitungBintang({ kcpm: 70, akurasi: "95.0" }, { kcpm: 60 })).toBe(3);
  });

  it("riwayat diurutkan menurut tanggal lebih dulu", () => {
    const b = bintangPerSesi([...riwayat([50, 60, 55])].reverse());
    expect([b.get("s1"), b.get("s2"), b.get("s3")]).toEqual([1, 2, 1]);
  });
});

describe("hitungLencana", () => {
  it("sesi pertama hanya memberi Langkah Pertama, tanpa Rekor Baru", () => {
    expect(hitungLencana(riwayat([50]), null)).toEqual([
      { kode: "langkah-pertama", sesiId: "s1", baru: true },
    ]);
    expect(hitungLencana([], 81)).toEqual([]);
  });

  it("Rekor Baru harus melampaui, bukan menyamai", () => {
    expect(kode(riwayat([50, 50]))).not.toContain("rekor-baru");
    expect(kode(riwayat([50, 40, 49]))).not.toContain("rekor-baru");
    expect(kode(riwayat([50, 40, 51]))).toContain("rekor-baru");
  });

  it("Naik Terus tepat pada kenaikan ketiga", () => {
    expect(kode(riwayat([50, 51, 52]))).not.toContain("naik-terus");
    const l = hitungLencana(riwayat([50, 51, 52, 53]), null).find((x) => x.kode === "naik-terus");
    expect(l).toEqual({ kode: "naik-terus", sesiId: "s4", baru: true });
  });

  it("Naik Terus putus bila KCPM turun atau sama di tengah", () => {
    expect(kode(riwayat([50, 51, 52, 52, 53, 54]))).not.toContain("naik-terus");
    expect(kode(riwayat([50, 51, 52, 40, 41, 42, 43]))).toContain("naik-terus");
  });

  it("Capai Target hanya bila kelas punya target, batas tepat sama", () => {
    expect(kode(riwayat([81]), 81)).toContain("capai-target");
    expect(kode(riwayat([80]), 81)).not.toContain("capai-target");
    expect(kode(riwayat([200]), null)).not.toContain("capai-target");
  });

  it("Rajin Membaca pada sesi kelima, dan lencana lama tidak ditandai baru", () => {
    expect(kode(riwayat([50, 50, 50, 50]))).not.toContain("rajin-membaca");
    const l = hitungLencana(riwayat([50, 50, 50, 50, 50], [96, 80, 80, 80, 80]), null);
    expect(l).toEqual([
      { kode: "langkah-pertama", sesiId: "s1", baru: false },
      { kode: "akurasi-emas", sesiId: "s1", baru: false },
      { kode: "rajin-membaca", sesiId: "s5", baru: true },
    ]);
  });
});

describe("susunPerayaan", () => {
  it("menyebut kenaikan, tetapi tidak pernah menyebut penurunan", () => {
    expect(susunPerayaan("Bima", riwayat([50, 55]), "s2", null)?.pesan).toBe(
      "Hebat, Bima! Kamu membaca 5 kata lebih banyak dari sebelumnya.",
    );
    for (const k of [50, 45]) {
      const p = susunPerayaan("Bima", riwayat([50, k]), "s2", null)!;
      expect(p.pesan).toBe("Terima kasih sudah membaca, Bima! Ayo latihan lagi minggu ini.");
      expect(p.pesan).not.toMatch(/\d|turun|kurang/);
    }
  });

  it("sesi lama dinilai menurut keadaan saat itu", () => {
    const p = susunPerayaan("Bima", riwayat([50, 55, 90]), "s2", 81)!;
    expect(p.bintang).toBe(2);
    expect(p.lencanaBaru).toEqual(["rekor-baru"]);
    expect(susunPerayaan("Bima", riwayat([50]), "lain", null)).toBeNull();
  });
});

const sesi = (id: string, siswa_id: string, tanggal: string, kcpm: number, akurasi = 80) => ({
  id,
  siswa_id,
  tanggal,
  kcpm,
  akurasi,
});
const KINI = new Date("2026-12-22T05:00:00Z");

describe("bintangKelas", () => {
  it("hanya bulan berjalan menurut waktu Jakarta, dibandingkan dengan sesi bulan lalu", () => {
    const data = [
      sesi("a", "x", "2026-11-30T16:59:00Z", 50), // masih 30 November WIB
      sesi("b", "x", "2026-11-30T17:00:00Z", 60), // sudah 1 Desember WIB: 2 bintang
      sesi("c", "y", "2026-12-10T02:00:00Z", 40, 96), // sesi pertama: 3 bintang
    ];
    expect(bintangKelas(data, 2, null, KINI)).toEqual({
      total: 5,
      target: 6,
      persen: (5 / 6) * 100,
    });
    expect(bintangKelas(data, 2, 4, KINI)).toEqual({ total: 5, target: 4, persen: 100 });
  });

  it("kelas tanpa siswa tidak membagi dengan nol", () => {
    expect(bintangKelas([], 0, null, KINI)).toEqual({ total: 0, target: 0, persen: 0 });
  });
});

describe("palingBerkembang", () => {
  const siswa = ["Gita", "Alya", "Bima", "Citra", "Dimas", "Eka", "Fajar"].map((n) => ({
    id: n,
    nama_panggilan: n,
  }));

  it("siswa dengan satu sesi, KCPM turun, atau sesi di luar 30 hari tidak masuk", () => {
    const data = [
      sesi("1", "Alya", "2026-12-20T02:00:00Z", 90),
      sesi("2", "Bima", "2026-12-01T02:00:00Z", 60),
      sesi("3", "Bima", "2026-12-20T02:00:00Z", 55),
      sesi("4", "Citra", "2026-11-01T02:00:00Z", 40),
      sesi("5", "Citra", "2026-12-20T02:00:00Z", 80),
      sesi("6", "Dimas", "2026-12-01T02:00:00Z", 60),
      sesi("7", "Dimas", "2026-12-20T02:00:00Z", 67),
    ];
    expect(palingBerkembang(siswa, data, KINI)).toEqual([
      { id: "Dimas", nama: "Dimas", kenaikan: 7 },
    ]);
  });

  it("maksimal lima siswa, ditampilkan menurut nama", () => {
    const data = siswa.flatMap((s, i) => [
      sesi(`${s.id}1`, s.id, "2026-12-01T02:00:00Z", 50),
      sesi(`${s.id}2`, s.id, "2026-12-20T02:00:00Z", 57 - i),
    ]);
    expect(palingBerkembang(siswa, data, KINI).map((s) => s.nama)).toEqual([
      "Alya",
      "Bima",
      "Citra",
      "Dimas",
      "Gita",
    ]);
  });
});
