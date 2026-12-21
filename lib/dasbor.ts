/** Ringkasan kelas untuk dasbor: sesi terakhir tiap siswa, rerata, dan status terhadap target. */

export interface SiswaKelas {
  id: string;
  nama_panggilan: string;
  nomor_absen: number | null;
}

export interface SesiRingkas {
  id: string;
  siswa_id: string;
  tanggal: string;
  kcpm: number;
  akurasi: number | string;
}

export type StatusTarget = "capai" | "bawah" | "tanpa-target" | "belum-dinilai";

export interface BarisSiswa extends SiswaKelas {
  sesiTerakhir: (Omit<SesiRingkas, "akurasi"> & { akurasi: number }) | null;
  jumlahSesi: number;
  status: StatusTarget;
}

export interface RingkasanKelas {
  jumlahSiswa: number;
  sudahDinilai: number;
  /** Rerata KCPM dari sesi terakhir tiap siswa yang sudah dinilai; null bila belum ada. */
  rerataKcpm: number | null;
  /** Null bila kelas tidak punya target. */
  diBawahTarget: number | null;
  siswa: BarisSiswa[];
}

export function ringkasKelas(
  siswa: SiswaKelas[],
  sesi: SesiRingkas[],
  target: number | null,
): RingkasanKelas {
  const perSiswa = new Map<string, SesiRingkas[]>();
  for (const s of sesi) {
    const daftar = perSiswa.get(s.siswa_id) ?? [];
    daftar.push(s);
    perSiswa.set(s.siswa_id, daftar);
  }

  const baris: BarisSiswa[] = siswa.map((s) => {
    const daftar = perSiswa.get(s.id) ?? [];
    const terakhir = daftar.reduce<SesiRingkas | null>(
      (a, b) => (!a || b.tanggal > a.tanggal ? b : a),
      null,
    );
    const status: StatusTarget = !terakhir
      ? "belum-dinilai"
      : target === null
        ? "tanpa-target"
        : terakhir.kcpm >= target
          ? "capai"
          : "bawah";
    return {
      ...s,
      sesiTerakhir: terakhir ? { ...terakhir, akurasi: Number(terakhir.akurasi) } : null,
      jumlahSesi: daftar.length,
      status,
    };
  });

  const dinilai = baris.filter((b) => b.sesiTerakhir);
  const rerata = dinilai.length
    ? Math.round(dinilai.reduce((t, b) => t + b.sesiTerakhir!.kcpm, 0) / dinilai.length)
    : null;

  return {
    jumlahSiswa: siswa.length,
    sudahDinilai: dinilai.length,
    rerataKcpm: rerata,
    diBawahTarget: target === null ? null : baris.filter((b) => b.status === "bawah").length,
    siswa: baris,
  };
}

/** Batas atas dan garis sumbu KCPM yang bulat (kelipatan 20, atau 40 bila nilainya besar). */
export function sumbuKcpm(maks: number, ruang = 1.1): { batas: number; ticks: number[] } {
  const langkah = maks * ruang > 160 ? 40 : 20;
  const batas = Math.max(langkah, Math.ceil((maks * ruang) / langkah) * langkah);
  return { batas, ticks: Array.from({ length: batas / langkah + 1 }, (_, i) => i * langkah) };
}
