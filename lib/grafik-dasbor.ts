import type { BarisSiswa } from "@/lib/dasbor";

const fmtHari = new Intl.DateTimeFormat("id-ID", { day: "numeric", month: "short", timeZone: "Asia/Jakarta" });

export interface SesiRingkasGrafik {
  tanggal: string;
  kcpm: number;
  akurasi: number | string;
}

export interface TitikSiswa {
  id: string;
  nama: string;
  kcpm: number;
  akurasi: number;
  status: BarisSiswa["status"];
}

export interface TitikTren {
  kunci: string;
  label: string;
  rerataKcpm: number;
  rerataAkurasi: number;
  jumlahSesi: number;
}

export interface ItemDistribusi {
  nama: string;
  nilai: number;
  warna: string;
}

export function susunTitikSiswa(siswa: readonly BarisSiswa[]): TitikSiswa[] {
  return siswa
    .filter((s) => s.sesiTerakhir)
    .map((s) => ({
      id: s.id,
      nama: s.nama_panggilan,
      kcpm: s.sesiTerakhir!.kcpm,
      akurasi: s.sesiTerakhir!.akurasi,
      status: s.status,
    }))
    .sort((a, b) => b.kcpm - a.kcpm);
}

export function susunTrenHarian(sesi: readonly SesiRingkasGrafik[]): TitikTren[] {
  const grup = new Map<string, { tanggal: Date; sumKcpm: number; sumAk: number; n: number }>();
  for (const s of sesi) {
    const d = new Date(s.tanggal);
    const kunci = d.toLocaleDateString("en-CA", { timeZone: "Asia/Jakarta" });
    const cur = grup.get(kunci) ?? { tanggal: d, sumKcpm: 0, sumAk: 0, n: 0 };
    cur.sumKcpm += s.kcpm;
    cur.sumAk += Number(s.akurasi);
    cur.n += 1;
    grup.set(kunci, cur);
  }
  return [...grup.entries()]
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([kunci, g]) => ({
      kunci,
      label: fmtHari.format(g.tanggal),
      rerataKcpm: Math.round(g.sumKcpm / g.n),
      rerataAkurasi: Math.round((g.sumAk / g.n) * 10) / 10,
      jumlahSesi: g.n,
    }));
}

export function susunDistribusiKelas(siswa: readonly BarisSiswa[], target: number | null) {
  const jmlCapai = siswa.filter((s) => s.status === "capai").length;
  const jmlBawah = siswa.filter((s) => s.status === "bawah").length;
  const jmlBelum = siswa.filter((s) => s.status === "belum-dinilai").length;
  const jmlTanpaTarget = siswa.filter((s) => s.status === "tanpa-target").length;

  const item: ItemDistribusi[] = (
    target !== null
      ? [
          { nama: "Mencapai target", nilai: jmlCapai, warna: "var(--target-capai)" },
          { nama: "Di bawah target", nilai: jmlBawah, warna: "var(--target-bawah)" },
          { nama: "Belum dinilai", nilai: jmlBelum, warna: "var(--border)" },
        ]
      : [
          { nama: "Sudah dinilai", nilai: jmlTanpaTarget, warna: "var(--target-capai)" },
          { nama: "Belum dinilai", nilai: jmlBelum, warna: "var(--border)" },
        ]
  ).filter((d) => d.nilai > 0);

  return { jmlCapai, jmlBawah, jmlBelum, item };
}
