import { bintangPerSesi, hitungBintang } from "@/lib/gamifikasi";
import type { LevelBacaan, RingkasanPetaSiswa, SesiRingkasLevel } from "@/types/asesmen";
import type { SiswaRingkas, TeksRingkas } from "@/types/domain";

const MIN_BINTANG_BUKA_LEVEL = 2;

/** Urutkan siswa menurut nama panggilan (A–Z). */
export function urutkanSiswaAbjad(siswa: readonly SiswaRingkas[]): SiswaRingkas[] {
  return [...siswa].sort((a, b) => a.nama_panggilan.localeCompare(b.nama_panggilan, "id"));
}

/** Format label kelas rapi tanpa duplikasi angka (mis. "1" -> "Kelas 1", "1A" -> "Kelas 1A"). */
export function formatLabelKelas(namaKelas: string, jenjang: number): string {
  const bersih = namaKelas.trim();
  if (!bersih || /^\d+$/.test(bersih)) return `Kelas ${jenjang}`;
  if (/^kelas\s+/i.test(bersih)) return bersih;
  return `Kelas ${bersih}`;
}

/**
 * Menyusun hingga 6 level bacaan berurutan khusus untuk jenjang kelas siswa (tanpa loncat kelas/level):
 * Teks bawaan ditempatkan lebih dulu (urut jumlah kata), diikuti teks buatan guru berdasarkan waktu dibuat
 * agar penambahan cerita baru tidak menggeser level yang sudah dikerjakan siswa.
 * Perhitungan bintang memakai aturan tunggal dari lib/gamifikasi agar konsisten dengan layar perayaan.
 */
export function susunLevelBacaanSiswa(
  siswaId: string,
  teks: readonly TeksRingkas[],
  jenjangKelas: number,
  _targetKcpm: number | null,
  riwayatSesi: readonly SesiRingkasLevel[],
): RingkasanPetaSiswa {
  const daftarLevelTeks = teks
    .filter((t) => t.jenjang === jenjangKelas)
    .map((t) =>
      t.dibuat_oleh === null
        ? { ...t, judul: t.judul.replace(/^Latihan:\s*/i, "") }
        : t,
    )
    .sort((a, b) => {
      const aCustom = a.dibuat_oleh === null ? 0 : 1;
      const bCustom = b.dibuat_oleh === null ? 0 : 1;
      if (aCustom !== bCustom) return aCustom - bCustom;
      if (aCustom === 1) {
        const waktuA = a.created_at ? Date.parse(a.created_at) : 0;
        const waktuB = b.created_at ? Date.parse(b.created_at) : 0;
        if (waktuA !== waktuB) return waktuA - waktuB;
      }
      return a.jumlah_kata - b.jumlah_kata || a.judul.localeCompare(b.judul, "id");
    })
    .slice(0, 6);

  const sesiSiswa = riwayatSesi.filter((s) => s.siswa_id === siswaId);
  const bintangMap = bintangPerSesi(
    sesiSiswa.map((s, idx) => ({
      id: s.id ?? `sesi-${idx}`,
      tanggal: s.tanggal ?? new Date(idx * 1000).toISOString(),
      kcpm: s.kcpm,
      akurasi: s.akurasi,
    })),
  );

  const terbaikPerTeks = new Map<string, { kcpm: number; akurasi: number; bintang: 1 | 2 | 3 }>();
  sesiSiswa.forEach((s, idx) => {
    if (!s.teks_id) return;
    const kcpm = Math.round(s.kcpm);
    const akurasi = Math.round(s.akurasi);
    const kunci = s.id ?? `sesi-${idx}`;
    const bintang = bintangMap.get(kunci) ?? hitungBintang(s, null);
    const lama = terbaikPerTeks.get(s.teks_id);
    if (!lama || bintang > lama.bintang || (bintang === lama.bintang && kcpm > lama.kcpm)) {
      terbaikPerTeks.set(s.teks_id, { kcpm, akurasi, bintang });
    }
  });

  let sebelumnyaLulus = true;
  const levels: LevelBacaan[] = daftarLevelTeks.map((t, idx) => {
    const hasil = terbaikPerTeks.get(t.id);
    const terkunci = idx > 0 && !sebelumnyaLulus;
    const selesai = !terkunci && Boolean(hasil);
    const bintang: 0 | 1 | 2 | 3 = !terkunci && hasil ? hasil.bintang : 0;
    const lulus = !terkunci && bintang >= MIN_BINTANG_BUKA_LEVEL;
    const poin = !terkunci && hasil ? bintang * 100 + hasil.kcpm : 0;
    sebelumnyaLulus = lulus;

    return {
      level: idx + 1,
      teks: t,
      selesai,
      lulus,
      terkunci,
      bintang,
      poin,
      kcpmTerbaik: !terkunci && hasil ? hasil.kcpm : null,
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
