import { LENCANA } from "@/constants/gamifikasi";
import { hitungLencana } from "@/lib/gamifikasi";
import type { CeritaKelasItem, LencanaKelasItem, RingkasanPapan, SesiPapan } from "@/types/asesmen";
import type { KodeLencana } from "@/types/gamifikasi";

/** Menghitung ringkasan capaian bersama satu kelas untuk layar proyektor tanpa peringkat individu. */
export function ringkasPapanKelas(
  siswaIds: readonly string[],
  sesi: readonly SesiPapan[],
  targetKcpm: number | null,
): RingkasanPapan {
  const totalSesi = sesi.length;
  const totalKataBenar = sesi.reduce((acc, s) => acc + (Number(s.jumlah_benar) || 0), 0);
  const perSiswa = new Map<string, SesiPapan[]>();
  const ceritaMap = new Map<string, CeritaKelasItem>();

  for (const s of sesi) {
    const daftar = perSiswa.get(s.siswa_id) ?? [];
    daftar.push(s);
    perSiswa.set(s.siswa_id, daftar);

    if (s.teks) {
      const ada = ceritaMap.get(s.teks.id);
      if (ada) ada.kaliDibaca += 1;
      else ceritaMap.set(s.teks.id, { ...s.teks, kaliDibaca: 1 });
    }
  }

  const hitungKode = new Map<KodeLencana, number>();
  for (const riwayat of perSiswa.values()) {
    for (const l of hitungLencana(riwayat, targetKcpm)) {
      hitungKode.set(l.kode, (hitungKode.get(l.kode) ?? 0) + 1);
    }
  }

  const koleksiLencana: LencanaKelasItem[] = (Object.keys(LENCANA) as KodeLencana[])
    .filter((kode) => (hitungKode.get(kode) ?? 0) > 0)
    .map((kode) => ({ kode, jumlahPeraih: hitungKode.get(kode)! }));

  const ceritaDitaklukkan = [...ceritaMap.values()]
    .sort((a, b) => b.kaliDibaca - a.kaliDibaca || a.judul.localeCompare(b.judul, "id"))
    .slice(0, 6);

  const siswaAktif = perSiswa.size;
  const pesanSemangat =
    totalSesi === 0
      ? "Yuk mulai petualangan membaca pertama bersama hari ini!"
      : totalKataBenar >= 500
        ? "Luar biasa! Semangat membaca kelas kita makin bersinar setiap hari!"
        : "Hebat! Setiap kata yang kita baca membawa bintang baru untuk kelas!";

  return {
    totalSesi,
    totalKataBenar,
    siswaAktif,
    totalSiswa: siswaIds.length,
    koleksiLencana,
    ceritaDitaklukkan,
    pesanSemangat,
  };
}
