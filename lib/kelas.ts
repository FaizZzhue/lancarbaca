/** Bagian murni kelola kelas & siswa: acuan target, validasi, dan penguraian daftar nama. */
import { z } from "zod";

/**
 * Acuan awal KCPM per jenjang dari Kusumaningtyas dkk. (2025). Bukan norma nasional;
 * guru boleh mengubahnya. Jenjang lain tidak punya acuan.
 */
export const TARGET_ACUAN: Readonly<Record<number, number>> = { 2: 66, 3: 81, 4: 122 };

export const JENJANG = [1, 2, 3, 4, 5, 6] as const;

const angkaOpsional = (min: number, max: number, pesan: string) =>
  z
    .string()
    .trim()
    .transform((s, ctx) => {
      if (s === "") return null;
      const n = Number(s);
      if (!Number.isInteger(n) || n < min || n > max) {
        ctx.addIssue({ code: "custom", message: pesan });
        return z.NEVER;
      }
      return n;
    });

export const skemaKelas = z.object({
  nama_kelas: z
    .string()
    .trim()
    .min(1, "Nama kelas wajib diisi.")
    .max(60, "Nama kelas maksimal 60 karakter."),
  jenjang: z.coerce
    .number({ message: "Pilih jenjang kelas." })
    .int()
    .min(1, "Pilih jenjang kelas.")
    .max(6, "Pilih jenjang kelas."),
  target_kcpm: angkaOpsional(1, 300, "Target KCPM harus bilangan bulat 1–300."),
});

/** Pengaturan kelas yang sudah ada: data kelas ditambah pilihan gamifikasi (F10). */
export const skemaUbahKelas = skemaKelas.extend({
  target_bintang: angkaOpsional(1, 2000, "Target bintang harus bilangan bulat 1–2000."),
  layar_perayaan: z.string().transform((s) => s === "ya"),
});

export const skemaSiswa = z.object({
  nama_panggilan: z
    .string()
    .trim()
    .min(1, "Nama panggilan wajib diisi.")
    .max(60, "Nama panggilan maksimal 60 karakter."),
  nomor_absen: angkaOpsional(1, 99, "Nomor absen harus bilangan bulat 1–99."),
});

export interface SiswaBaru {
  nama_panggilan: string;
  nomor_absen: number | null;
}

/**
 * Uraikan daftar siswa yang ditempel guru, satu siswa per baris. Baris boleh diawali
 * nomor absen ("12. Dodi", "12 Dodi", "12) Dodi", "12<Tab>Dodi"). Baris tanpa nomor diberi
 * nomor berikutnya yang belum terpakai.
 */
export function uraiDaftarSiswa(
  teks: string,
  nomorTerpakai: Iterable<number> = [],
): { siswa: SiswaBaru[]; galat: string[] } {
  const terpakai = new Set(nomorTerpakai);
  const baris = teks
    .split(/\r?\n/)
    .map((b) => b.trim())
    .filter(Boolean);

  const awal: { nama: string; nomor: number | null; baris: number }[] = [];
  const galat: string[] = [];
  baris.forEach((b, i) => {
    const m = b.match(/^(\d{1,3})\s*[.):\-\t]?\s+(.+)$/) ?? b.match(/^(\d{1,3})[.)](.+)$/);
    const nama = (m ? m[2] : b).trim().replace(/\s+/g, " ");
    const nomor = m ? Number(m[1]) : null;
    if (nama.length > 60) galat.push(`Baris ${i + 1}: nama lebih dari 60 karakter.`);
    else if (nomor !== null && (nomor < 1 || nomor > 99))
      galat.push(`Baris ${i + 1}: nomor absen harus 1–99.`);
    else if (nomor !== null && terpakai.has(nomor))
      galat.push(`Baris ${i + 1}: nomor absen ${nomor} sudah dipakai.`);
    else {
      if (nomor !== null) terpakai.add(nomor);
      awal.push({ nama, nomor, baris: i + 1 });
    }
  });

  let berikut = 1;
  const siswa: SiswaBaru[] = [];
  for (const s of awal) {
    let nomor = s.nomor;
    if (nomor === null) {
      while (terpakai.has(berikut)) berikut++;
      if (berikut > 99) {
        galat.push(`Baris ${s.baris}: nomor absen sudah habis (maksimal 99).`);
        continue;
      }
      nomor = berikut;
      terpakai.add(nomor);
    }
    siswa.push({ nama_panggilan: s.nama, nomor_absen: nomor });
  }
  if (siswa.length > 60) galat.push("Maksimal 60 siswa sekali tambah.");
  return { siswa, galat };
}
