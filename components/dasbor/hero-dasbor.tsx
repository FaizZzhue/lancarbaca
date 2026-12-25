import { Download, Mic, Presentation } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { IkonBintang } from "@/components/gamifikasi/bintang";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

interface HeroDasborProps {
  namaGuru: string;
  kelas: { id: string; nama_kelas: string; jenjang: number; is_demo: boolean };
  jumlahSiswa: number;
  sudahDinilai: number;
  totalBintangBulan: number;
}

export function HeroDasbor({ namaGuru, kelas, jumlahSiswa, sudahDinilai, totalBintangBulan }: HeroDasborProps) {
  const persen = jumlahSiswa > 0 ? Math.round((sudahDinilai / jumlahSiswa) * 100) : 0;

  return (
    <section aria-labelledby="sapaan-guru" className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-muted-foreground text-xs font-medium sm:text-sm">Selamat datang kembali</p>
          <h1 id="sapaan-guru" className="font-heading text-ink text-2xl font-bold tracking-[-0.025em] sm:text-3xl">
            Halo, {namaGuru}
          </h1>
        </div>
        <Link
          href={`/kelas/${kelas.id}/papan`}
          className="bg-card border-border hover:border-brand/50 focus-visible:ring-ring inline-flex items-center gap-2 rounded-full border px-3.5 py-1.5 text-xs font-semibold shadow-xs transition-colors outline-none focus-visible:ring-2 sm:text-sm"
        >
          <IkonBintang className="size-4 sm:size-5" />
          <span className="tabular-nums">{totalBintangBulan} bintang bulan ini</span>
        </Link>
      </div>

      <div className="bg-hero-banner relative overflow-hidden rounded-3xl p-5 text-white shadow-sm sm:p-7">
        <div className="grid items-center gap-6 md:grid-cols-[1.25fr_0.9fr]">
          <div className="space-y-3.5">
            <div className="flex flex-wrap items-center gap-2">
              <Badge className="bg-white/15 text-white hover:bg-white/20">Kelas {kelas.nama_kelas} · Jenjang {kelas.jenjang}</Badge>
              {kelas.is_demo && <Badge className="bg-bintang text-ink hover:bg-bintang">Data contoh</Badge>}
            </div>

            <div className="space-y-1">
              <h2 className="font-heading text-xl font-bold tracking-[-0.02em] text-balance sm:text-2xl">
                {jumlahSiswa === 0
                  ? `Siapkan daftar siswa Kelas ${kelas.nama_kelas}`
                  : persen === 100
                    ? `Semua siswa Kelas ${kelas.nama_kelas} sudah dinilai!`
                    : `Lanjutkan asesmen Kelas ${kelas.nama_kelas}`}
              </h2>
              <p className="text-sm text-white/85">
                {jumlahSiswa === 0
                  ? "Tambahkan nama panggilan siswa untuk mulai mengukur kelancaran membaca."
                  : `${sudahDinilai} dari ${jumlahSiswa} siswa sudah dinilai (${persen}%).`}
              </p>
            </div>

            {jumlahSiswa > 0 && (
              <div className="max-w-md">
                <div role="progressbar" aria-label="Progres siswa yang sudah dinilai" aria-valuemin={0} aria-valuemax={100} aria-valuenow={persen} className="h-2.5 overflow-hidden rounded-full bg-white/20">
                  <div className="bg-bintang h-full rounded-full transition-[width] duration-300" style={{ width: `${persen}%` }} />
                </div>
              </div>
            )}

            <div className="flex flex-wrap items-center gap-2 pt-0.5">
              <Button asChild className="bg-warm hover:bg-warm/90 h-10 rounded-full px-5 font-semibold text-white">
                <Link href={jumlahSiswa === 0 ? `/kelas/${kelas.id}` : `/sesi/baru?kelas=${kelas.id}`}>
                  <Mic className="size-4" aria-hidden="true" />
                  {jumlahSiswa === 0 ? "Tambah siswa" : "Mulai asesmen"}
                </Link>
              </Button>
              {jumlahSiswa > 0 && (
                <Button asChild variant="outline" className="h-10 rounded-full border-white/40 bg-white/10 px-4 text-xs text-white hover:bg-white/20 hover:text-white sm:text-sm">
                  <a href={`/api/kelas/${kelas.id}/ekspor`} download>
                    <Download className="size-4" aria-hidden="true" /> Ekspor CSV
                  </a>
                </Button>
              )}
              <Button asChild variant="outline" className="h-10 rounded-full border-white/40 bg-white/10 px-4 text-xs text-white hover:bg-white/20 hover:text-white sm:text-sm">
                <Link href={`/kelas/${kelas.id}/papan`}>
                  <Presentation className="size-4" aria-hidden="true" /> Papan
                </Link>
              </Button>
            </div>
          </div>

          <div className="relative mx-auto hidden w-full max-w-xs overflow-hidden rounded-2xl border-2 border-white/25 md:block">
            <Image src="/ilustrasi/cerita-umum.jpg" alt="Ilustrasi siswa membaca cerita bergambar" width={640} height={360} priority className="aspect-[16/10] h-full w-full object-cover" />
          </div>
        </div>
      </div>
    </section>
  );
}
