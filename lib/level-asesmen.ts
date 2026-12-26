import type { LevelBacaan, RingkasanPetaSiswa, SesiRingkasLevel } from "@/types/asesmen";
import type { SiswaRingkas, TeksRingkas } from "@/types/domain";

const MIN_BINTANG_BUKA_LEVEL = 2;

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
 * Menyusun hingga 6 level bacaan berurutan khusus untuk jenjang kelas siswa (tanpa loncat kelas/level):
 * Level N terbuka bila Level N-1 sudah meraih minimal 2 bintang.
 */
export function susunLevelBacaanSiswa(
  siswaId: string,
  teks: readonly TeksRingkas[],
  jenjangKelas: number,
  targetKcpm: number | null,
  riwayatSesi: readonly SesiRingkasLevel[],
): RingkasanPetaSiswa {
  const daftarLevelTeks = teks
    .filter((t) => t.jenjang === jenjangKelas)
    .map((t) =>
      t.dibuat_oleh === null
        ? { ...t, judul: t.judul.replace(/^Latihan:\s*/i, "") }
        : t,
    )
    .sort((a, b) => a.jumlah_kata - b.jumlah_kata || a.judul.localeCompare(b.judul, "id"))
    .slice(0, 6);

  const sesiSiswa = riwayatSesi.filter((s) => s.siswa_id === siswaId);
  const terbaikPerTeks = new Map<string, { kcpm: number; akurasi: number; bintang: 1 | 2 | 3 }>();
  for (const s of sesiSiswa) {
    if (!s.teks_id) continue;
    const kcpm = Math.round(s.kcpm);
    const akurasi = Math.round(s.akurasi);
    const bintang = hitungBintangLevel(kcpm, akurasi, targetKcpm);
    const lama = terbaikPerTeks.get(s.teks_id);
    if (!lama || bintang > lama.bintang || (bintang === lama.bintang && kcpm > lama.kcpm)) {
      terbaikPerTeks.set(s.teks_id, { kcpm, akurasi, bintang });
    }
  }

  let sebelumnyaLulus = true;
  const levels: LevelBacaan[] = daftarLevelTeks.map((t, idx) => {
    const hasil = terbaikPerTeks.get(t.id);
    const selesai = Boolean(hasil);
    const bintang: 0 | 1 | 2 | 3 = hasil ? hasil.bintang : 0;
    const lulus = bintang >= MIN_BINTANG_BUKA_LEVEL;
    const terkunci = idx > 0 && !sebelumnyaLulus;
    const poin = hasil ? bintang * 100 + hasil.kcpm : 0;
    sebelumnyaLulus = !terkunci && lulus;

    return {
      level: idx + 1,
      teks: t,
      selesai,
      lulus,
      terkunci,
      bintang,
      poin,
      kcpmTerbaik: hasil ? hasil.kcpm : null,
    };
  });

  const jumlahSelesai = levels.filter((l) => l.lulus).length;
  const totalBintang = levels.reduce((acc, l) => acc + l.bintang, 0);
  const totalPoin = levels.reduce((acc, l) => acc + l.poin, 0);
  const levelBerikutnya =
    levels.find((l) => !l.terkunci && !l.lulus) ??
    [...levels].reverse().find((l) => !l.terkunci) ??
    levels[0] ??
    null;

  return { levels, jumlahSelesai, totalBintang, totalPoin, levelBerikutnya };
}
