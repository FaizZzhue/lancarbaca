import type { LevelBacaan, RingkasanPetaSiswa, SesiRingkasLevel } from "@/types/asesmen";
import type { SiswaRingkas, TeksRingkas } from "@/types/domain";

/** Urutkan siswa menurut nama panggilan (A–Z). */
export function urutkanSiswaAbjad(siswa: readonly SiswaRingkas[]): SiswaRingkas[] {
  return [...siswa].sort((a, b) => a.nama_panggilan.localeCompare(b.nama_panggilan, "id"));
}

function hitungBintangLevel(kcpm: number, akurasi: number, targetKcpm: number | null): 1 | 2 | 3 {
  if (targetKcpm ? kcpm >= targetKcpm && akurasi >= 85 : akurasi >= 90) return 3;
  if (akurasi >= 75) return 2;
  return 1;
}

/**
 * Menyusun peta level bacaan (Level 1, 2, 3, ...) untuk satu siswa tertentu,
 * diurutkan dari bacaan jenjang kelas paling ringan hingga menantang.
 */
export function susunLevelBacaanSiswa(
  siswaId: string,
  teks: readonly TeksRingkas[],
  jenjangKelas: number,
  targetKcpm: number | null,
  riwayatSesi: readonly SesiRingkasLevel[],
): RingkasanPetaSiswa {
  const teksSesuai = teks.filter((t) => t.jenjang === jenjangKelas);
  const teksDekat = teks.filter((t) => t.jenjang !== jenjangKelas && Math.abs(t.jenjang - jenjangKelas) <= 1);
  const teksLain = teks.filter((t) => Math.abs(t.jenjang - jenjangKelas) > 1);

  const urutRingan = (a: TeksRingkas, b: TeksRingkas) => a.jumlah_kata - b.jumlah_kata || a.judul.localeCompare(b.judul, "id");
  const daftarLevelTeks = [...teksSesuai.sort(urutRingan), ...teksDekat.sort(urutRingan), ...teksLain.sort(urutRingan)].slice(0, 8);

  const sesiSiswa = riwayatSesi.filter((s) => s.siswa_id === siswaId);
  const terbaikPerTeks = new Map<string, { kcpm: number; akurasi: number }>();
  for (const s of sesiSiswa) {
    if (!s.teks_id) continue;
    const lama = terbaikPerTeks.get(s.teks_id);
    if (!lama || s.kcpm > lama.kcpm) {
      terbaikPerTeks.set(s.teks_id, { kcpm: Math.round(s.kcpm), akurasi: Math.round(s.akurasi) });
    }
  }

  const levels: LevelBacaan[] = daftarLevelTeks.map((t, idx) => {
    const hasil = terbaikPerTeks.get(t.id);
    const selesai = Boolean(hasil);
    const bintang = hasil ? hitungBintangLevel(hasil.kcpm, hasil.akurasi, targetKcpm) : 0;
    const poin = hasil ? bintang * 100 + hasil.kcpm : 0;
    return {
      level: idx + 1,
      teks: t,
      selesai,
      bintang,
      poin,
      kcpmTerbaik: hasil ? hasil.kcpm : null,
    };
  });

  const jumlahSelesai = levels.filter((l) => l.selesai).length;
  const totalBintang = levels.reduce((acc, l) => acc + l.bintang, 0);
  const totalPoin = levels.reduce((acc, l) => acc + l.poin, 0);
  const levelBerikutnya = levels.find((l) => !l.selesai) ?? levels[levels.length - 1] ?? null;

  return { levels, jumlahSelesai, totalBintang, totalPoin, levelBerikutnya };
}
