/** Bagian murni autentikasi: validasi form, tujuan pengalihan yang aman, dan pesan galat. */
import { z } from "zod";

export const BERANDA_APLIKASI = "/dasbor";

/** Awalan rute yang hanya boleh dibuka guru yang sudah masuk. */
export const RUTE_TERLINDUNGI = ["/dasbor", "/kelas", "/siswa", "/teks", "/sesi"] as const;
/** Rute yang tidak perlu dibuka lagi bila sudah masuk. */
export const RUTE_TAMU = ["/masuk", "/daftar"] as const;

const cocokAwalan = (path: string, awalan: readonly string[]) =>
  awalan.some((a) => path === a || path.startsWith(`${a}/`));

export const butuhMasuk = (path: string) => cocokAwalan(path, RUTE_TERLINDUNGI);
export const khususTamu = (path: string) => cocokAwalan(path, RUTE_TAMU);

/**
 * Tujuan setelah masuk. Hanya jalur relatif di situs ini yang diterima,
 * untuk mencegah pengalihan ke situs lain (open redirect).
 */
export function tujuanAman(lanjut: unknown): string {
  if (typeof lanjut !== "string") return BERANDA_APLIKASI;
  if (!lanjut.startsWith("/") || lanjut.startsWith("//") || lanjut.includes("\\")) {
    return BERANDA_APLIKASI;
  }
  return lanjut;
}

export const skemaMasuk = z.object({
  email: z.email("Format email tidak valid."),
  sandi: z.string().min(1, "Kata sandi wajib diisi."),
});

export const skemaDaftar = z.object({
  nama: z.string().trim().min(1, "Nama wajib diisi.").max(100, "Nama terlalu panjang."),
  sekolah: z.string().trim().max(150, "Nama sekolah terlalu panjang."),
  email: z.email("Format email tidak valid."),
  sandi: z
    .string()
    .min(8, "Kata sandi minimal 8 karakter.")
    .max(72, "Kata sandi maksimal 72 karakter."),
});

/** Pesan galat per kolom dari hasil validasi Zod (pesan pertama tiap kolom). */
export function galatPerKolom(error: z.ZodError): Record<string, string> {
  const out: Record<string, string> = {};
  for (const issue of error.issues) {
    const kolom = String(issue.path[0] ?? "");
    if (kolom && !out[kolom]) out[kolom] = issue.message;
  }
  return out;
}

/** Kode galat Supabase Auth → pesan Bahasa Indonesia. */
export function pesanGalatAuth(kode: string | undefined): string {
  switch (kode) {
    case "invalid_credentials":
      return "Email atau kata sandi salah.";
    case "email_not_confirmed":
      return "Email belum dikonfirmasi. Buka tautan konfirmasi yang dikirim ke email Anda.";
    case "user_already_exists":
    case "email_exists":
      return "Email sudah terdaftar. Silakan masuk.";
    case "weak_password":
      return "Kata sandi terlalu lemah. Gunakan minimal 8 karakter dengan kombinasi huruf dan angka.";
    case "over_email_send_rate_limit":
    case "over_request_rate_limit":
      return "Terlalu banyak percobaan. Tunggu beberapa menit, lalu coba lagi.";
    case "signup_disabled":
      return "Pendaftaran sedang ditutup.";
    default:
      return "Terjadi kendala saat menghubungi server. Coba lagi.";
  }
}
