import { describe, expect, it } from "vitest";
import { botPratinjau, kondisiBaca, masaBerlakuSah, susunLaporan, tautanAktif } from "./laporan-ortu";
import { SARAN } from "@/constants/laporan-ortu";
import type { SumberLaporan } from "@/types/gamifikasi";
import { alamatDasar, bentukTokenSah, buatToken, hashToken } from "./token-ortu";

const sesi = (n: number, kcpm: number, akurasi = 96) => ({
  id: `sesi-${n}`,
  tanggal: new Date(Date.UTC(2026, 10, n, 3)).toISOString(),
  kcpm,
  akurasi,
});
const sumber = (ubah: Partial<SumberLaporan> = {}): SumberLaporan => ({
  siswa: { nama_panggilan: "Dodi" },
  kelas: { nama_kelas: "3A", target_kcpm: 81, is_demo: false },
  sekolah: "SDN 1",
  sesi: [sesi(1, 70), sesi(2, 85)],
  kataSulit: ["Pasir", "karang", "pasir"],
  ...ubah,
});

describe("token", () => {
  it("unik, berbentuk sah, dan hash-nya konsisten", () => {
    const token = Array.from({ length: 200 }, buatToken);
    expect(new Set(token).size).toBe(200);
    expect(token.every(bentukTokenSah)).toBe(true);
    expect(hashToken(token[0])).toBe(hashToken(token[0]));
    expect(hashToken(token[0])).toMatch(/^[0-9a-f]{64}$/);
    expect(hashToken(token[0])).not.toBe(hashToken(token[1]));
  });
  it("menolak bentuk yang tidak sah", () => {
    for (const t of ["", "abc", "a".repeat(44), `${"a".repeat(42)}/`, `${"a".repeat(42)}'`])
      expect(bentukTokenSah(t)).toBe(false);
  });
  it("alamat dasar mengikuti konfigurasi, lalu domain produksi, lalu asal permintaan", () => {
    const vercel = { VERCEL_PROJECT_PRODUCTION_URL: "contoh.vercel.app" };
    expect(alamatDasar({ ...vercel, SITE_URL: "https://a.id/" }, "http://x")).toBe("https://a.id");
    expect(alamatDasar(vercel, "http://x")).toBe("https://contoh.vercel.app");
    expect(alamatDasar({}, "http://localhost:3000")).toBe("http://localhost:3000");
  });
});

describe("masa berlaku", () => {
  const sekarang = new Date("2026-12-22T00:00:00Z");
  const besok = "2026-12-23T00:00:00Z";
  it("aktif sebelum kedaluwarsa", () => {
    expect(tautanAktif({ kedaluwarsa_pada: besok, dicabut_pada: null }, sekarang)).toBe(true);
  });
  it("tidak aktif tepat saat kedaluwarsa", () => {
    const t = { kedaluwarsa_pada: sekarang.toISOString(), dicabut_pada: null };
    expect(tautanAktif(t, sekarang)).toBe(false);
  });
  it("tidak aktif setelah dicabut", () => {
    const t = { kedaluwarsa_pada: besok, dicabut_pada: "2026-12-21T00:00:00Z" };
    expect(tautanAktif(t, sekarang)).toBe(false);
  });
  it("hanya menerima 7, 30, atau 90 hari", () => {
    expect([7, 30, 90].every(masaBerlakuSah)).toBe(true);
    expect([0, 31, 365, NaN].some(masaBerlakuSah)).toBe(false);
  });
});

describe("saran", () => {
  it("memilih saran menurut kondisi; akurasi didahulukan", () => {
    expect(kondisiBaca(100, 89.9, 81)).toBe("akurasi-rendah");
    expect(kondisiBaca(80, 90, 81)).toBe("bawah-target");
    expect(kondisiBaca(81, 95, 81)).toBe("lancar");
    expect(kondisiBaca(20, 95, null)).toBe("lancar");
  });
  it("memberi 2–3 saran untuk tiap kondisi", () => {
    for (const s of Object.values(SARAN)) {
      expect(s.length).toBeGreaterThanOrEqual(2);
      expect(s.length).toBeLessThanOrEqual(3);
    }
  });
});

describe("susunLaporan", () => {
  it("memakai sesi terakhir menurut tanggal", () => {
    const l = susunLaporan(sumber({ sesi: [sesi(9, 90), sesi(2, 60)] }))!;
    expect(l.terakhir).toMatchObject({ kcpm: 90, bintang: 3 });
    expect(l.grafik.map((g) => g.kcpm)).toEqual([60, 90]);
    expect(l.lencana).toContain("capai-target");
  });
  it("membatasi grafik 10 sesi dan kata 10 buah tanpa pengulangan", () => {
    const l = susunLaporan(
      sumber({
        sesi: Array.from({ length: 14 }, (_, i) => sesi(i + 1, 50 + i)),
        kataSulit: ["Ibu", "ibu", ...Array.from({ length: 20 }, (_, i) => `kata${i}`)],
      }),
    )!;
    expect(l.grafik).toHaveLength(10);
    expect(l.grafik.at(-1)!.kcpm).toBe(63);
    expect(l.kataLatihan).toHaveLength(10);
    expect(l.kataLatihan.slice(0, 2)).toEqual(["ibu", "kata0"]);
  });
  it("menyatukan kata yang hanya berbeda huruf besar atau tanda baca di tepi", () => {
    const l = susunLaporan(sumber({ kataSulit: ["kecil.", "Kecil", "“anak-anak,”", "—"] }))!;
    expect(l.kataLatihan).toEqual(["kecil", "anak-anak"]);
  });
  it("null bila belum ada sesi", () => {
    expect(susunLaporan(sumber({ sesi: [] }))).toBeNull();
  });
  it("tidak memuat kolom terlarang walau terbawa dari basis data", () => {
    const kotor = sumber();
    Object.assign(kotor.siswa, { nomor_absen: 7123, id: "id-siswa" });
    Object.assign(kotor.kelas, { guru: { email: "guru@contoh.id" } });
    Object.assign(kotor.sesi[1], { transkrip: "ini transkrip", teks: { isi: "teks lengkap" } });
    const teks = JSON.stringify(susunLaporan(kotor));
    for (const larangan of ["7123", "id-siswa", "guru@", "transkrip", "teks lengkap", "sesi-"])
      expect(teks).not.toContain(larangan);
  });
});

describe("botPratinjau", () => {
  it("mengenali pengambil pratinjau, bukan peramban ponsel", () => {
    expect(botPratinjau("WhatsApp/2.23.20.0")).toBe(true);
    expect(botPratinjau("facebookexternalhit/1.1")).toBe(true);
    expect(botPratinjau(null)).toBe(true);
    expect(
      botPratinjau(
        "Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Mobile Safari/537.36",
      ),
    ).toBe(false);
  });
});
