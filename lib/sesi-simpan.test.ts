import { describe, expect, it } from "vitest";
import { GalatSimpan, siapkanSimpan, susunKataTersimpan } from "./sesi-simpan";
import { skemaSimpanSesi } from "@/schemas/sesi";

const ISI = "Ibu memasak nasi.\n\nAdik bermain bola.";
const ID = "8d0c2a8e-6a5b-4c1e-9f0a-1b2c3d4e5f60";

const req = (lain: Partial<Parameters<typeof siapkanSimpan>[1]> = {}) =>
  skemaSimpanSesi.parse({
    siswaId: ID,
    teksId: ID,
    transkrip: "ibu memasak nasi adik main bola",
    durasiDetik: 30,
    ...lain,
  });

describe("siapkanSimpan", () => {
  it("menghitung ulang skor dari teks, bukan dari klien", () => {
    const p = siapkanSimpan(ISI, req());
    expect(p.p_jumlah_benar).toBe(5);
    expect(p.p_jumlah_salah).toBe(1);
    expect(p.p_kcpm).toBe(10);
    expect(p.p_detail).toHaveLength(6);
    expect(p.p_detail[4]).toMatchObject({ kata_acuan: "bermain", label: "salah" });
  });

  it("menerapkan koreksi guru dan mengabaikan urutan di luar teks", () => {
    const p = siapkanSimpan(
      ISI,
      req({
        koreksi: [
          { urutan: 4, label: "benar" },
          { urutan: 99, label: "salah" },
        ],
      }),
    );
    expect(p.p_jumlah_benar).toBe(6);
    expect(p.p_akurasi).toBe(100);
    expect(p.p_detail[4]).toMatchObject({ label: "benar", dikoreksi_guru: true });
  });

  it("membatasi durasi ke 60 detik", () => {
    const p = siapkanSimpan(ISI, req({ durasiDetik: 600 }));
    expect(p.p_durasi_detik).toBe(60);
    expect(p.p_kcpm).toBe(5);
  });

  it("menolak sesi tanpa kata yang dinilai", () => {
    expect(() => siapkanSimpan(ISI, req({ transkrip: "" }))).toThrow(GalatSimpan);
  });

  it("menolak skor atau durasi aneh dari klien", () => {
    expect(skemaSimpanSesi.safeParse({ ...req(), durasiDetik: -1 }).success).toBe(false);
    expect(
      skemaSimpanSesi.safeParse({ ...req(), koreksi: [{ urutan: 1, label: "belum_dibaca" }] })
        .success,
    ).toBe(false);
    // Kolom skor kiriman klien dibuang oleh skema.
    const r = skemaSimpanSesi.parse({ ...req(), kcpm: 999 });
    expect("kcpm" in r).toBe(false);
  });
});

describe("susunKataTersimpan", () => {
  it("mengembalikan pembagian paragraf dari teks asli", () => {
    const detail = siapkanSimpan(ISI, req()).p_detail;
    const a = susunKataTersimpan(detail, ISI);
    expect(a.words.map((w) => w.paragraf)).toEqual([0, 0, 0, 1, 1, 1]);
    expect(a.posisiTerakhir).toBe(5);
  });

  it("tetap tampil satu paragraf bila teks sudah dihapus", () => {
    const detail = siapkanSimpan(ISI, req()).p_detail;
    expect(susunKataTersimpan(detail, null).words.every((w) => w.paragraf === 0)).toBe(true);
  });
});
