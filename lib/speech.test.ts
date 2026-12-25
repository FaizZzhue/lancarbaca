import { describe, expect, it } from "vitest";
import { bolehDicobaLagi, gabungPotongan, klasifikasiGalat, pisahkanHasil } from "./speech";
import type { SpeechResultLike } from "@/types/scoring";

const hasil = (teks: string, isFinal: boolean): SpeechResultLike => ({
  isFinal,
  length: 1,
  0: { transcript: teks },
});

describe("gabungPotongan", () => {
  it("menggabungkan potongan desktop yang tidak tumpang tindih", () => {
    expect(gabungPotongan(["saya suka", " makan nasi", ""])).toBe("saya suka makan nasi");
  });

  it("tidak menduplikasi hasil kumulatif Chrome Android", () => {
    expect(gabungPotongan(["saya", "saya suka", "Saya suka makan"])).toBe("Saya suka makan");
  });

  it("membuang potongan yang sudah tercakup", () => {
    expect(gabungPotongan(["saya suka makan", "saya suka"])).toBe("saya suka makan");
  });
});

describe("pisahkanHasil", () => {
  it("memisahkan final dan interim", () => {
    expect(pisahkanHasil([hasil("ibu", true), hasil("memasak", false)])).toEqual({
      final: ["ibu"],
      interim: ["memasak"],
    });
  });
});

describe("klasifikasiGalat", () => {
  it("mengabaikan hening dan mengenali izin ditolak", () => {
    expect(klasifikasiGalat("no-speech")).toBeNull();
    expect(klasifikasiGalat("not-allowed")).toBe("izin-ditolak");
    expect(klasifikasiGalat("network")).toBe("jaringan");
  });
  it("mencoba lagi hanya untuk galat yang bisa sesaat", () => {
    expect(bolehDicobaLagi("izin-ditolak")).toBe(true);
    expect(bolehDicobaLagi("tidak-ada-mikrofon")).toBe(true);
    expect(bolehDicobaLagi("jaringan")).toBe(true);
    expect(bolehDicobaLagi("tidak-didukung")).toBe(false);
  });
});
