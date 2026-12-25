import { AKURASI_CUKUP, MAKS_KATA_LATIHAN, MAKS_SESI_GRAFIK, MASA_BERLAKU, SARAN } from "@/constants/laporan-ortu";
import { bintangPerSesi, hitungLencana, urutkanSesi } from "@/lib/gamifikasi";
import type { KondisiBaca, LaporanOrtu, MasaTautan, SumberLaporan } from "@/types/gamifikasi";

const BOT = /bot|crawl|spider|preview|whatsapp|facebookexternalhit|telegram|slack|discord|skype|curl|wget/i;
const rapikanKata = (kata: string) =>
  kata.toLocaleLowerCase("id").replace(/^[^\p{L}\p{N}]+|[^\p{L}\p{N}]+$/gu, "");

export function masaBerlakuSah(hari: number): boolean {
  return (MASA_BERLAKU as readonly number[]).includes(hari);
}

export function tautanAktif(t: MasaTautan, sekarang = new Date()): boolean {
  return t.dicabut_pada === null && Date.parse(t.kedaluwarsa_pada) > sekarang.getTime();
}

export function botPratinjau(userAgent: string | null): boolean {
  return !userAgent || BOT.test(userAgent);
}

export function kondisiBaca(kcpm: number, akurasi: number, target: number | null): KondisiBaca {
  if (akurasi < AKURASI_CUKUP) return "akurasi-rendah";
  if (target !== null && kcpm < target) return "bawah-target";
  return "lancar";
}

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
