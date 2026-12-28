import { describe, expect, it } from "vitest";
import { hostDiizinkan, labelJenjang, petakanGoogleBooks, petakanOpenLibrary, saringBuku, tautanLisensi } from "./buku";
import { skemaBuku } from "@/schemas/buku";

const form = {
  judul: " Bola Tiwi ",
  penulis: "",
  jenjang_min: "1",
  jenjang_maks: "2",
  bahasa: "Indonesia",
  sumber: "lets_read",
  id_sumber: "",
  tautan_baca: "https://www.letsreadasia.org/book/bola-tiwi",
  sampul_url: "",
  lisensi: "CC BY-NC-ND 4.0",
  deskripsi_singkat: "",
};
const kolomGalat = (ubah: object) =>
  skemaBuku.safeParse({ ...form, ...ubah }).error?.issues.map((i) => i.path[0]) ?? [];

describe("petakanGoogleBooks", () => {
  it("memetakan buku dan mengubah tautan http menjadi https", () => {
    const [b] = petakanGoogleBooks({
      items: [
        {
          id: "abc",
          volumeInfo: {
            title: "Contoh",
            authors: ["A", "B"],
            language: "id",
            previewLink: "http://books.google.com/books?id=abc",
            imageLinks: { thumbnail: "http://books.google.com/books/content?id=abc" },
          },
          accessInfo: { viewability: "ALL_PAGES", publicDomain: true },
        },
      ],
    });
    expect(b).toEqual({
      sumber: "google_books",
      id_sumber: "abc",
      judul: "Contoh",
      penulis: "A, B",
      bahasa: "Indonesia",
      tautan_baca: "https://books.google.com/books?id=abc",
      sampul_url: "https://books.google.com/books/content?id=abc",
      lisensi: "Domain publik",
      deskripsi_singkat: null,
    });
  });

  it("membuang buku tanpa halaman baca, tautan asing, dan respons rusak", () => {
    const buku = (previewLink: string, viewability: string) => ({
      id: "x",
      volumeInfo: { title: "T", previewLink },
      accessInfo: { viewability },
    });
    expect(
      petakanGoogleBooks({
        items: [
          buku("https://books.google.com/x", "NO_PAGES"),
          buku("https://contoh.com/x", "PARTIAL"),
          null,
        ],
      }),
    ).toEqual([]);
    expect(petakanGoogleBooks({ error: { code: 429 } })).toEqual([]);
    expect(petakanGoogleBooks(null)).toEqual([]);
  });
});

describe("petakanOpenLibrary", () => {
  it("hanya mengambil buku berakses publik yang punya pindaian", () => {
    const hasil = petakanOpenLibrary({
      docs: [
        {
          key: "/works/OL1W",
          title: "Terbuka",
          author_name: ["Penulis"],
          ebook_access: "public",
          ia: ["terbuka0000pin", "terbuka_librivox", "terbuka01"],
          cover_i: 7,
          language: ["ind"],
        },
        { key: "/works/OL2W", title: "Pinjam", ebook_access: "borrowable", ia: ["pinjam"] },
        { key: "/works/OL3W", title: "Tanpa pindaian", ebook_access: "public" },
      ],
    });
    expect(hasil).toHaveLength(1);
    expect(hasil[0]).toMatchObject({
      id_sumber: "OL1W",
      bahasa: "Indonesia",
      tautan_baca: "https://archive.org/details/terbuka01",
      sampul_url: "https://covers.openlibrary.org/b/id/7-M.jpg",
    });
  });
});

describe("skemaBuku", () => {
  it("menerima form manual dan mengosongkan kolom opsional", () => {
    expect(skemaBuku.parse(form)).toMatchObject({
      judul: "Bola Tiwi",
      penulis: null,
      jenjang_min: 1,
      jenjang_maks: 2,
      sampul_url: null,
    });
  });
  it("menolak judul kosong, jenjang kosong, dan jenjang terbalik", () => {
    expect(kolomGalat({ judul: " " })).toEqual(["judul"]);
    expect(kolomGalat({ jenjang_min: "" })).toContain("jenjang_min");
    expect(kolomGalat({ jenjang_min: "4" })).toEqual(["jenjang_maks"]);
  });
  it("menolak tautan yang bukan milik sumbernya", () => {
    for (const tautan_baca of [
      "javascript:alert(1)",
      "http://www.letsreadasia.org/x",
      "https://letsreadasia.org.contoh.com/x",
      "https://openlibrary.org/works/OL1W",
    ]) {
      expect(kolomGalat({ tautan_baca })).toEqual(["tautan_baca"]);
    }
    expect(kolomGalat({ sampul_url: "https://contoh.com/a.jpg" })).toEqual(["sampul_url"]);
    expect(kolomGalat({ sampul_url: "https://storage.googleapis.com/lain/a.png" })).toEqual([
      "sampul_url",
    ]);
  });
  it("mengganti sampul kecil Let's Read dengan gambar aslinya", () => {
    const asli = "https://storage.googleapis.com/lets-read-asia/assets/images/a.png";
    const kecil = `https://letsread-images.hamropatro.com/x=/300x400/smart/${asli}`;
    expect(skemaBuku.parse({ ...form, sampul_url: kecil }).sampul_url).toBe(asli);
    expect(skemaBuku.parse({ ...form, sampul_url: asli }).sampul_url).toBe(asli);
  });
});

it("hostDiizinkan menerima subdomain, menolak host mirip", () => {
  expect(hostDiizinkan("https://www.archive.org/x", ["archive.org"])).toBe(true);
  expect(hostDiizinkan("https://bukanarchive.org/x", ["archive.org"])).toBe(false);
});

it("saringBuku memakai rentang jenjang dan kata pada judul atau penulis", () => {
  const buku = [
    { judul: "Bola Tiwi", penulis: "Lina", jenjang_min: 1, jenjang_maks: 2 },
    { judul: "Takut", penulis: null, jenjang_min: 2, jenjang_maks: 3 },
  ];
  expect(saringBuku(buku, { jenjang: 2, cari: "" })).toHaveLength(2);
  expect(saringBuku(buku, { jenjang: 3, cari: "" })).toEqual([buku[1]]);
  expect(saringBuku(buku, { jenjang: null, cari: " LINA bola" })).toEqual([buku[0]]);
  expect(labelJenjang(1, 2)).toBe("Kelas 1–2");
  expect(labelJenjang(3, 3)).toBe("Kelas 3");
});

it("tautanLisensi hanya mengenali lisensi Creative Commons", () => {
  expect(tautanLisensi("CC BY-NC-ND 4.0")).toBe(
    "https://creativecommons.org/licenses/by-nc-nd/4.0/deed.id",
  );
  expect(tautanLisensi("CC-BY-NC-4.0")).toBe(
    "https://creativecommons.org/licenses/by-nc/4.0/deed.id",
  );
  expect(tautanLisensi("Domain publik (AS)")).toBeNull();
});
