import { describe, expect, it } from "vitest";
import { align, angkaKeKata, applyCorrections, countWords, nilaiSesi, normalizeWord, rescore, tokenizeReference, tokenizeTranscript } from "./scoring";
import type { Label } from "@/types/scoring";

const labels = (isi: string, transkrip: string): Label[] =>
  align(isi, transkrip).words.map((w) => w.label);

describe("normalisasi", () => {
  it("huruf kecil, tanda baca, dan kata ulang", () => {
    expect(normalizeWord("Budi,")).toBe("budi");
    expect(normalizeWord("“Ayo!”")).toBe("ayo");
    expect(normalizeWord("kupu-kupu")).toBe("kupukupu");
    expect(normalizeWord("kupu2")).toBe("kupukupu");
    expect(normalizeWord("—")).toBe("");
  });

  it("angka 0–100 menjadi kata", () => {
    expect(angkaKeKata(0)).toBe("nol");
    expect(angkaKeKata(11)).toBe("sebelas");
    expect(angkaKeKata(17)).toBe("tujuh belas");
    expect(angkaKeKata(40)).toBe("empat puluh");
    expect(angkaKeKata(99)).toBe("sembilan puluh sembilan");
    expect(angkaKeKata(100)).toBe("seratus");
    expect(tokenizeTranscript("ada 23 ekor")).toEqual(["ada", "dua", "puluh", "tiga", "ekor"]);
    expect(tokenizeTranscript("tahun 2026")).toEqual(["tahun", "2026"]);
  });

  it("menghitung jumlah kata dan menjaga paragraf", () => {
    const isi = "Rani pergi ke pasar.\n\nIa membeli sayur — dan buah.";
    expect(countWords(isi)).toBe(9);
    const t = tokenizeReference(isi);
    expect(t[0]).toMatchObject({ urutan: 0, tampil: "Rani", token: "rani", paragraf: 0 });
    expect(t[4]).toMatchObject({ tampil: "Ia", paragraf: 1 });
  });
});

describe("penjajaran dan skor", () => {
  // 1
  it("semua benar", () => {
    const { skor } = nilaiSesi("Ibu memasak nasi goreng", "ibu memasak nasi goreng", 60);
    expect(skor).toMatchObject({ jumlahBenar: 4, jumlahSalah: 0, jumlahTerlewat: 0, kcpm: 4 });
    expect(skor.akurasi).toBe(100);
  });

  // 2
  it("satu substitusi", () => {
    const a = align("Ibu memasak nasi goreng", "ibu memakan nasi goreng");
    expect(a.words.map((w) => w.label)).toEqual(["benar", "salah", "benar", "benar"]);
    expect(a.words[1].kataTerbaca).toBe("memakan");
    expect(rescore(a.words, 60).akurasi).toBe(75);
  });

  // 3
  it("satu kata terlewat di tengah", () => {
    expect(labels("Ibu memasak nasi goreng", "ibu nasi goreng")).toEqual([
      "benar",
      "terlewat",
      "benar",
      "benar",
    ]);
  });

  // 4
  it("berhenti di tengah teks: sisanya belum dibaca, bukan kesalahan", () => {
    const isi = "Saya suka makan nasi. Saya suka minum susu.";
    const a = align(isi, "saya suka makan");
    expect(a.words.map((w) => w.label)).toEqual([
      "benar",
      "benar",
      "benar",
      "belum_dibaca",
      "belum_dibaca",
      "belum_dibaca",
      "belum_dibaca",
      "belum_dibaca",
    ]);
    expect(a.posisiTerakhir).toBe(2);
    expect(rescore(a.words, 60)).toMatchObject({ akurasi: 100, jumlahBelumDibaca: 5 });
  });

  // 5
  it("kata sisipan dicatat tetapi tidak mengurangi skor", () => {
    const a = align("Adik bermain bola", "adik eh bermain bola");
    expect(a.words.map((w) => w.label)).toEqual(["benar", "benar", "benar"]);
    expect(a.insertions).toEqual([{ setelahUrutan: 0, kata: "eh" }]);
    expect(rescore(a.words, 60).akurasi).toBe(100);
  });

  // 6
  it('kata ulang "kupu-kupu" ditranskrip "kupu kupu" dihitung satu kata benar', () => {
    const a = align("Ada kupu-kupu terbang", "ada kupu kupu terbang");
    expect(a.words.map((w) => w.label)).toEqual(["benar", "benar", "benar"]);
    expect(a.words[1].kataTerbaca).toBe("kupu kupu");
    expect(a.insertions).toEqual([]);
  });

  // 7
  it('angka "2" di transkrip sama dengan "dua" di teks', () => {
    expect(labels("Kakak membeli dua buku", "kakak membeli 2 buku")).toEqual([
      "benar",
      "benar",
      "benar",
      "benar",
    ]);
  });

  // 8
  it("tanda baca dan huruf kapital diabaikan", () => {
    expect(labels("“Ayo, Dani!” seru Ibu.", "ayo dani seru ibu")).toEqual([
      "benar",
      "benar",
      "benar",
      "benar",
    ]);
  });

  // 9
  it("transkrip kosong: semua belum dibaca, skor nol", () => {
    const { alignment, skor } = nilaiSesi("Ibu memasak nasi", "", 60);
    expect(alignment.words.every((w) => w.label === "belum_dibaca")).toBe(true);
    expect(alignment.posisiTerakhir).toBe(-1);
    expect(skor).toMatchObject({ jumlahBenar: 0, kcpm: 0, akurasi: 0 });
  });

  // 10
  it("koreksi guru mengubah skor", () => {
    const isi = "Ibu memasak nasi goreng";
    const sebelum = nilaiSesi(isi, "ibu memakan nasi goreng", 60);
    expect(sebelum.skor).toMatchObject({ jumlahBenar: 3, akurasi: 75 });

    const sesudah = nilaiSesi(isi, "ibu memakan nasi goreng", 60, [{ urutan: 1, label: "benar" }]);
    expect(sesudah.skor).toMatchObject({ jumlahBenar: 4, jumlahSalah: 0, akurasi: 100 });
    expect(sesudah.alignment.words[1].dikoreksiGuru).toBe(true);
    expect(sesudah.alignment.words[0].dikoreksiGuru).toBe(false);
  });

  // 11
  it("durasi kurang dari 60 detik (selesai lebih awal)", () => {
    const { skor } = nilaiSesi(
      "satu dua tiga empat lima enam tujuh delapan sembilan sepuluh",
      "satu dua tiga empat lima enam tujuh delapan sembilan sepuluh",
      15,
    );
    expect(skor.kcpm).toBe(40);
  });

  // 12
  it("teks acuan berangka cocok dengan ucapan berbentuk kata", () => {
    expect(labels("Ada 23 ekor bebek", "ada dua puluh tiga ekor bebek")).toEqual([
      "benar",
      "benar",
      "benar",
      "benar",
    ]);
  });

  // 13
  it("koreksi melewati posisi terakhir mengubah belum dibaca di antaranya menjadi terlewat", () => {
    const a = align("satu dua tiga empat lima", "satu dua");
    const b = applyCorrections(a, [{ urutan: 4, label: "benar" }]);
    expect(b.words.map((w) => w.label)).toEqual([
      "benar",
      "benar",
      "terlewat",
      "terlewat",
      "benar",
    ]);
    expect(b.posisiTerakhir).toBe(4);
  });

  // 14
  it("kata yang sedang dicoba di akhir dihitung salah, bukan sisipan", () => {
    expect(labels("saya suka makan", "saya suka ma")).toEqual(["benar", "benar", "salah"]);
  });

  // 15
  it("durasi nol atau tidak valid tidak menghasilkan Infinity", () => {
    expect(rescore(["benar", "benar"], 0).kcpm).toBe(0);
    expect(rescore(["benar"], Number.NaN).kcpm).toBe(0);
  });

  // 16
  it("seri dipecahkan dengan kemiripan huruf", () => {
    const a = align("Dina bangun lebih awal", "dina bangung awal");
    expect(a.words.map((w) => w.label)).toEqual(["benar", "salah", "terlewat", "benar"]);
    expect(a.words[1].kataTerbaca).toBe("bangung");
  });
});
