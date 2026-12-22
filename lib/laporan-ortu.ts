import {
  bintangPerSesi,
  hitungLencana,
  urutkanSesi,
  type JumlahBintang,
  type KodeLencana,
  type SesiSkor,
} from "./gamifikasi";

/** Laporan membaca untuk orang tua (F11): masa berlaku, isi laporan, dan saran latihan. */

export const MASA_BERLAKU = [7, 30, 90] as const;
export const MASA_BERLAKU_BAWAAN = 30;
export const MAKS_SESI_GRAFIK = 10;
export const MAKS_KATA_LATIHAN = 10;
export const AKURASI_CUKUP = 90;

export const masaBerlakuSah = (hari: number) => (MASA_BERLAKU as readonly number[]).includes(hari);

export interface MasaTautan {
  kedaluwarsa_pada: string;
  dicabut_pada: string | null;
}

export const tautanAktif = (t: MasaTautan, sekarang = new Date()) =>
  t.dicabut_pada === null && Date.parse(t.kedaluwarsa_pada) > sekarang.getTime();

/** Pengambil pratinjau tautan (mis. WhatsApp) tidak dihitung sebagai orang yang membuka. */
const BOT =
  /bot|crawl|spider|preview|whatsapp|facebookexternalhit|telegram|slack|discord|skype|curl|wget/i;
export const botPratinjau = (userAgent: string | null) => !userAgent || BOT.test(userAgent);

export type KondisiBaca = "akurasi-rendah" | "bawah-target" | "lancar";

export function kondisiBaca(kcpm: number, akurasi: number, target: number | null): KondisiBaca {
  if (akurasi < AKURASI_CUKUP) return "akurasi-rendah";
  if (target !== null && kcpm < target) return "bawah-target";
  return "lancar";
}

export const SARAN: Record<KondisiBaca, readonly string[]> = {
  "akurasi-rendah": [
    "Pilih bacaan yang pendek dan mudah. Membaca pelan dengan benar lebih penting daripada cepat.",
    "Bacakan satu kalimat lebih dulu, lalu minta anak menirukan sambil menunjuk katanya.",
    "Bila ada kata yang keliru, sebutkan bunyinya dengan tenang, lalu ulangi kalimatnya bersama.",
  ],
  "bawah-target": [
    "Minta anak membaca nyaring sekitar 10 menit setiap hari, di waktu yang sama.",
    "Baca teks pendek yang sama dua atau tiga kali. Biasanya bacaan kedua terasa lebih lancar.",
    "Baca bersama-sama dengan suara keras agar anak mengikuti irama dan jeda kalimat.",
  ],
  lancar: [
    "Biarkan anak memilih sendiri buku yang disukainya, termasuk yang sedikit lebih menantang.",
    "Setelah membaca, minta anak menceritakan kembali isinya dengan kata-katanya sendiri.",
    "Ajak anak membacakan cerita untuk adik, kakek, atau nenek.",
  ],
};

/** Huruf kecil tanpa tanda baca di tepi, agar "kecil." dan "kecil" terhitung satu kata. */
const rapikanKata = (kata: string) =>
  kata.toLocaleLowerCase("id").replace(/^[^\p{L}\p{N}]+|[^\p{L}\p{N}]+$/gu, "");

export interface SumberLaporan {
  siswa: { nama_panggilan: string };
  kelas: { nama_kelas: string; target_kcpm: number | null; is_demo: boolean };
  sekolah: string | null;
  sesi: readonly SesiSkor[];
  /** Kata salah atau terlewat pada sesi terakhir, sesuai urutan di teks. */
  kataSulit: readonly string[];
}

export interface LaporanOrtu {
  nama: string;
  kelas: string;
  sekolah: string | null;
  contoh: boolean;
  target: number | null;
  terakhir: { tanggal: string; kcpm: number; akurasi: number; bintang: JumlahBintang };
  grafik: { tanggal: string; kcpm: number; akurasi: number }[];
  lencana: KodeLencana[];
  kataLatihan: string[];
  saran: readonly string[];
}

/**
 * Susun laporan dengan menyalin kolom satu per satu, sehingga kolom lain yang terbawa
 * (nomor absen, transkrip, id) tidak pernah ikut tampil. Null bila belum ada sesi.
 */
export function susunLaporan(s: SumberLaporan): LaporanOrtu | null {
  const urut = urutkanSesi(s.sesi);
  const akhir = urut.at(-1);
  if (!akhir) return null;
  const target = s.kelas.target_kcpm;
  const akurasi = Number(akhir.akurasi);
  const kata = [...new Set(s.kataSulit.map(rapikanKata).filter(Boolean))];
  return {
    nama: s.siswa.nama_panggilan,
    kelas: s.kelas.nama_kelas,
    sekolah: s.sekolah,
    contoh: s.kelas.is_demo,
    target,
    terakhir: {
      tanggal: akhir.tanggal,
      kcpm: akhir.kcpm,
      akurasi,
      bintang: bintangPerSesi(urut).get(akhir.id)!,
    },
    grafik: urut
      .slice(-MAKS_SESI_GRAFIK)
      .map((x) => ({ tanggal: x.tanggal, kcpm: x.kcpm, akurasi: Number(x.akurasi) })),
    lencana: hitungLencana(urut, target).map((l) => l.kode),
    kataLatihan: kata.slice(0, MAKS_KATA_LATIHAN),
    saran: SARAN[kondisiBaca(akhir.kcpm, akurasi, target)],
  };
}
