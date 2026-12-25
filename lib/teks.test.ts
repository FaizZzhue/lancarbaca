import { describe, expect, it } from "vitest";
import { analisisTeks, rapikanIsi } from "./teks";
import { skemaTeks } from "@/schemas/teks";

const kalimat = (n: number) => Array.from({ length: n }, () => "kata").join(" ");

describe("teks", () => {
  it("menghitung kata dan mendeteksi angka", () => {
    expect(analisisTeks("Ani membeli 3 buah apel.")).toEqual({ jumlahKata: 5, adaAngka: true });
    expect(analisisTeks("Ani membeli tiga buah apel.").adaAngka).toBe(false);
  });

  it("merapikan spasi dan baris kosong berlebih", () => {
    expect(rapikanIsi("  Satu dua.  \r\n\r\n\r\n\r\n  Tiga empat.  ")).toBe(
      "Satu dua.\n\nTiga empat.",
    );
  });

  it("membatasi 20–300 kata", () => {
    const dasar = { judul: "Uji", jenjang: "3" };
    expect(skemaTeks.safeParse({ ...dasar, isi: kalimat(19) }).error?.issues[0].message).toBe(
      "Teks minimal 20 kata.",
    );
    expect(skemaTeks.safeParse({ ...dasar, isi: kalimat(301) }).error?.issues[0].message).toBe(
      "Teks maksimal 300 kata.",
    );
    expect(skemaTeks.parse({ ...dasar, isi: kalimat(20) }).jenjang).toBe(3);
  });
});
