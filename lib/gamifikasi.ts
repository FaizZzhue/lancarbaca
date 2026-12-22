/**
 * Gamifikasi kemajuan pribadi (F10): bintang, lencana, dan ringkasan kelas.
 * Semua dihitung dari sesi yang sudah tersimpan di server dan tidak disimpan di basis data.
 * Siswa hanya dibandingkan dengan dirinya sendiri; tidak ada peringkat antarsiswa.
 */

export interface SesiSkor {
  id: string;
  tanggal: string;
  kcpm: number;
  akurasi: number | string;
}

export type JumlahBintang = 1 | 2 | 3;

export const AKURASI_BINTANG_PERTAMA = 90;
export const AKURASI_EMAS = 95;
export const SESI_RAJIN = 5;
export const BINTANG_PER_SISWA = 3;
const KENAIKAN_BERTURUT = 3;
const HARI_BERKEMBANG = 30;
const MAKS_BERKEMBANG = 5;

/** Urut dari sesi terlama; `id` menjadi penentu bila waktunya sama. */
export function urutkanSesi<T extends SesiSkor>(sesi: readonly T[]): T[] {
  return [...sesi].sort(
    (a, b) => Date.parse(a.tanggal) - Date.parse(b.tanggal) || (a.id < b.id ? -1 : 1),
  );
}

/**
 * 1 bintang karena menyelesaikan sesi, +1 bila KCPM naik dari sesi sebelumnya
 * (sesi pertama: akurasi minimal 90%), +1 bila akurasi minimal 95%.
 */
export function hitungBintang(
  sekarang: Pick<SesiSkor, "kcpm" | "akurasi">,
  sebelumnya: Pick<SesiSkor, "kcpm"> | null,
): JumlahBintang {
  const akurasi = Number(sekarang.akurasi);
  const maju = sebelumnya ? sekarang.kcpm > sebelumnya.kcpm : akurasi >= AKURASI_BINTANG_PERTAMA;
  return (1 + Number(maju) + Number(akurasi >= AKURASI_EMAS)) as JumlahBintang;
}

/** Bintang tiap sesi milik satu siswa, dengan kunci id sesi. */
export function bintangPerSesi(riwayat: readonly SesiSkor[]): Map<string, JumlahBintang> {
  const urut = urutkanSesi(riwayat);
  return new Map(urut.map((s, i) => [s.id, hitungBintang(s, urut[i - 1] ?? null)]));
}

export const LENCANA = {
  "langkah-pertama": { nama: "Langkah Pertama", syarat: "Menyelesaikan sesi pertama" },
  "rekor-baru": { nama: "Rekor Baru", syarat: "Melampaui KCPM tertinggi sebelumnya" },
  "akurasi-emas": { nama: "Akurasi Emas", syarat: "Akurasi 95% atau lebih" },
  "naik-terus": { nama: "Naik Terus", syarat: "KCPM naik tiga kali berturut-turut" },
  "rajin-membaca": { nama: "Rajin Membaca", syarat: "Sudah lima sesi membaca" },
  "capai-target": { nama: "Capai Target", syarat: "Mencapai target KCPM kelas" },
} as const;

export type KodeLencana = keyof typeof LENCANA;

export interface LencanaSiswa {
  kode: KodeLencana;
  /** Sesi tempat lencana pertama kali diperoleh. */
  sesiId: string;
  /** Diperoleh pada sesi terakhir. */
  baru: boolean;
}

/** Lencana yang sudah diperoleh satu siswa, sesuai urutan di LENCANA. */
export function hitungLencana(
  riwayat: readonly SesiSkor[],
  targetKelas: number | null,
): LencanaSiswa[] {
  const urut = urutkanSesi(riwayat);
  const pertama = new Map<KodeLencana, string>();
  let tertinggi = -Infinity;
  let naik = 0;

  urut.forEach((s, i) => {
    naik = i > 0 && s.kcpm > urut[i - 1].kcpm ? naik + 1 : 0;
    const diperoleh: Record<KodeLencana, boolean> = {
      "langkah-pertama": i === 0,
      "rekor-baru": i > 0 && s.kcpm > tertinggi,
      "akurasi-emas": Number(s.akurasi) >= AKURASI_EMAS,
      "naik-terus": naik >= KENAIKAN_BERTURUT,
      "rajin-membaca": i + 1 >= SESI_RAJIN,
      "capai-target": targetKelas !== null && s.kcpm >= targetKelas,
    };
    for (const kode of Object.keys(LENCANA) as KodeLencana[])
      if (diperoleh[kode] && !pertama.has(kode)) pertama.set(kode, s.id);
    tertinggi = Math.max(tertinggi, s.kcpm);
  });

  const idTerakhir = urut.at(-1)?.id;
  return (Object.keys(LENCANA) as KodeLencana[])
    .filter((kode) => pertama.has(kode))
    .map((kode) => {
      const sesiId = pertama.get(kode)!;
      return { kode, sesiId, baru: sesiId === idTerakhir };
    });
}

export interface Perayaan {
  bintang: JumlahBintang;
  lencanaBaru: KodeLencana[];
  pesan: string;
}

/**
 * Isi layar perayaan untuk satu sesi, dinilai menurut keadaan saat sesi itu berlangsung.
 * Pesan tidak pernah menyebut penurunan. Null bila sesi tidak ada di riwayat.
 */
export function susunPerayaan(
  nama: string,
  riwayat: readonly SesiSkor[],
  sesiId: string,
  targetKelas: number | null,
): Perayaan | null {
  const urut = urutkanSesi(riwayat);
  const posisi = urut.findIndex((s) => s.id === sesiId);
  if (posisi < 0) return null;
  const sesi = urut[posisi];
  const sebelumnya = urut[posisi - 1] ?? null;
  const selisih = sebelumnya ? sesi.kcpm - sebelumnya.kcpm : 0;

  const pesan = !sebelumnya
    ? `Hebat, ${nama}! Kamu sudah menyelesaikan sesi membaca pertamamu.`
    : selisih > 0
      ? `Hebat, ${nama}! Kamu membaca ${selisih} kata lebih banyak dari sebelumnya.`
      : `Terima kasih sudah membaca, ${nama}! Ayo latihan lagi minggu ini.`;

  return {
    bintang: hitungBintang(sesi, sebelumnya),
    lencanaBaru: hitungLencana(urut.slice(0, posisi + 1), targetKelas)
      .filter((l) => l.baru)
      .map((l) => l.kode),
    pesan,
  };
}

export interface SesiSiswa extends SesiSkor {
  siswa_id: string;
}

function kelompokkan(sesi: readonly SesiSiswa[]): Map<string, SesiSiswa[]> {
  const per = new Map<string, SesiSiswa[]>();
  for (const s of sesi) per.set(s.siswa_id, [...(per.get(s.siswa_id) ?? []), s]);
  return per;
}

const fmtBulan = new Intl.DateTimeFormat("en-CA", {
  year: "numeric",
  month: "2-digit",
  timeZone: "Asia/Jakarta",
});

const fmtNamaBulan = new Intl.DateTimeFormat("id-ID", { month: "long", timeZone: "Asia/Jakarta" });

/** Nama bulan berjalan menurut waktu Jakarta, mis. "Desember". */
export const namaBulan = (sekarang = new Date()) => fmtNamaBulan.format(sekarang);

export interface BintangKelas {
  total: number;
  target: number;
  /** 0–100, untuk bilah kemajuan. */
  persen: number;
}

/**
 * Total bintang kelas pada bulan berjalan (waktu Jakarta). `sesi` harus memuat riwayat lengkap,
 * karena bintang sesi pertama bulan ini dibandingkan dengan sesi bulan sebelumnya.
 */
export function bintangKelas(
  sesi: readonly SesiSiswa[],
  jumlahSiswa: number,
  targetBintang: number | null,
  sekarang = new Date(),
): BintangKelas {
  const bulan = fmtBulan.format(sekarang);
  let total = 0;
  for (const riwayat of kelompokkan(sesi).values()) {
    const bintang = bintangPerSesi(riwayat);
    for (const s of riwayat)
      if (fmtBulan.format(new Date(s.tanggal)) === bulan) total += bintang.get(s.id)!;
  }
  const target = targetBintang ?? BINTANG_PER_SISWA * jumlahSiswa;
  return { total, target, persen: target > 0 ? Math.min(100, (total / target) * 100) : 0 };
}

export interface SiswaBerkembang {
  id: string;
  nama: string;
  kenaikan: number;
}

/**
 * Hingga 5 siswa dengan kenaikan KCPM terbesar dalam 30 hari terakhir (sesi terakhir dikurangi
 * sesi pertama pada periode itu). Diurutkan menurut nama agar tidak terbaca sebagai peringkat.
 */
export function palingBerkembang(
  siswa: readonly { id: string; nama_panggilan: string }[],
  sesi: readonly SesiSiswa[],
  sekarang = new Date(),
): SiswaBerkembang[] {
  const akhir = sekarang.getTime();
  const awal = akhir - HARI_BERKEMBANG * 24 * 60 * 60 * 1000;
  const per = kelompokkan(
    sesi.filter((s) => {
      const t = Date.parse(s.tanggal);
      return t >= awal && t <= akhir;
    }),
  );
  const menurutNama = (a: SiswaBerkembang, b: SiswaBerkembang) =>
    a.nama.localeCompare(b.nama, "id");
  return siswa
    .flatMap((s) => {
      const urut = urutkanSesi(per.get(s.id) ?? []);
      const kenaikan = urut.length >= 2 ? urut.at(-1)!.kcpm - urut[0].kcpm : 0;
      return kenaikan > 0 ? [{ id: s.id, nama: s.nama_panggilan, kenaikan }] : [];
    })
    .sort((a, b) => b.kenaikan - a.kenaikan || menurutNama(a, b))
    .slice(0, MAKS_BERKEMBANG)
    .sort(menurutNama);
}
