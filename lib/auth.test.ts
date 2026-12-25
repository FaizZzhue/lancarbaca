import { describe, expect, it } from "vitest";
import { butuhMasuk, galatDaftar, galatPerKolom, khususTamu, pesanGalatAuth, tujuanAman } from "./auth";
import { skemaDaftar } from "@/schemas/auth";

describe("tujuanAman", () => {
  it("menerima jalur relatif di situs ini", () => {
    expect(tujuanAman("/sesi/baru")).toBe("/sesi/baru");
    expect(tujuanAman("/kelas/abc?x=1")).toBe("/kelas/abc?x=1");
  });

  it("menolak pengalihan ke situs lain", () => {
    expect(tujuanAman("https://jahat.test")).toBe("/dasbor");
    expect(tujuanAman("//jahat.test")).toBe("/dasbor");
    expect(tujuanAman("/\\jahat.test")).toBe("/dasbor");
    expect(tujuanAman(null)).toBe("/dasbor");
  });
});

describe("rute", () => {
  it("mengenali rute terlindungi dan rute tamu", () => {
    expect(butuhMasuk("/sesi/baru")).toBe(true);
    expect(butuhMasuk("/dasbor")).toBe(true);
    expect(butuhMasuk("/coba")).toBe(false);
    expect(butuhMasuk("/pojok-baca")).toBe(false);
    expect(butuhMasuk("/pojok-baca/kelola")).toBe(true);
    expect(butuhMasuk("/kelasku")).toBe(false);
    expect(khususTamu("/masuk")).toBe(true);
    expect(khususTamu("/")).toBe(false);
  });
});

describe("validasi daftar", () => {
  it("memberi pesan per kolom dalam Bahasa Indonesia", () => {
    const r = skemaDaftar.safeParse({ nama: " ", sekolah: "", email: "bukan-email", sandi: "123" });
    expect(r.success).toBe(false);
    if (!r.success) {
      expect(galatPerKolom(r.error)).toEqual({
        nama: "Nama wajib diisi.",
        email: "Format email tidak valid.",
        sandi: "Kata sandi minimal 8 karakter.",
      });
    }
  });

  it("memetakan kode galat Supabase", () => {
    expect(pesanGalatAuth("invalid_credentials")).toBe("Email atau kata sandi salah.");
    expect(pesanGalatAuth("tidak_dikenal")).toMatch(/kendala/);
  });

  it("menolak email ganda dengan jelas dan menawarkan halaman masuk", () => {
    const s = galatDaftar("user_already_exists");
    expect(s.galat).toMatch(/akun baru tidak dibuat/);
    expect(s.galatKolom?.email).toBe("Email sudah terdaftar.");
    expect(s.tautan?.href).toBe("/masuk");
    expect(galatDaftar("weak_password").tautan).toBeUndefined();
  });
});
