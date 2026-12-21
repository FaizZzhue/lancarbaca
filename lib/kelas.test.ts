import { describe, expect, it } from "vitest";
import { skemaKelas, skemaSiswa, uraiDaftarSiswa } from "./kelas";

describe("skemaKelas", () => {
  it("menerima target kosong sebagai null", () => {
    expect(skemaKelas.parse({ nama_kelas: " 3A ", jenjang: "3", target_kcpm: "" })).toEqual({
      nama_kelas: "3A",
      jenjang: 3,
      target_kcpm: null,
    });
  });

  it("menolak target di luar 1–300 dan jenjang kosong", () => {
    const r = skemaKelas.safeParse({ nama_kelas: "3A", jenjang: "", target_kcpm: "500" });
    expect(r.success).toBe(false);
    expect(r.error?.issues.map((i) => i.path[0]).sort()).toEqual(["jenjang", "target_kcpm"]);
  });
});

describe("skemaSiswa", () => {
  it("nomor absen opsional", () => {
    expect(skemaSiswa.parse({ nama_panggilan: "Dodi", nomor_absen: "" }).nomor_absen).toBeNull();
    expect(skemaSiswa.safeParse({ nama_panggilan: "Dodi", nomor_absen: "1,5" }).success).toBe(
      false,
    );
  });
});

describe("uraiDaftarSiswa", () => {
  it("membaca nomor absen dalam berbagai format", () => {
    const { siswa, galat } = uraiDaftarSiswa("1. Dodi\n2) Ani\n3 Budi  Santoso\n4\tCitra\n\n");
    expect(galat).toEqual([]);
    expect(siswa).toEqual([
      { nama_panggilan: "Dodi", nomor_absen: 1 },
      { nama_panggilan: "Ani", nomor_absen: 2 },
      { nama_panggilan: "Budi Santoso", nomor_absen: 3 },
      { nama_panggilan: "Citra", nomor_absen: 4 },
    ]);
  });

  it("memberi nomor berikutnya yang belum terpakai", () => {
    const { siswa } = uraiDaftarSiswa("Dodi\n3. Ani\nBudi", [1]);
    expect(siswa.map((s) => s.nomor_absen)).toEqual([2, 3, 4]);
  });

  it("melaporkan nomor ganda", () => {
    const { siswa, galat } = uraiDaftarSiswa("1. Dodi\n1. Ani", []);
    expect(siswa).toHaveLength(1);
    expect(galat).toEqual(["Baris 2: nomor absen 1 sudah dipakai."]);
  });
});
