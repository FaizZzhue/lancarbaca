import {
  BookOpen,
  ChevronRight,
  Download,
  Library,
  Mic,
  Presentation,
  Users,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { IkonBintang } from "@/components/gamifikasi/bintang";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface HeroDasborProps {
  namaGuru: string;
  kelas: {
    id: string;
    nama_kelas: string;
    jenjang: number;
    is_demo: boolean;
  };
  jumlahSiswa: number;
  sudahDinilai: number;
  totalBintangBulan: number;
}

/**
 * Bagian awal dasbor guru (terinspirasi area "tampilan awal dashboard" Gambar 2 & tata letak web Gambar 4):
 * sapaan guru, pil bintang kelas, kartu progres asesmen utama, dan 4 pintasan pastel responsif.
 */
export function HeroDasbor({
  namaGuru,
  kelas,
  jumlahSiswa,
  sudahDinilai,
  totalBintangBulan,
}: HeroDasborProps) {
  const persen = jumlahSiswa > 0 ? Math.round((sudahDinilai / jumlahSiswa) * 100) : 0;

  return (
    <section aria-labelledby="sapaan-guru" className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-muted-foreground text-sm font-medium">Selamat datang kembali</p>
          <h1 id="sapaan-guru" className="font-heading text-ink text-2xl font-extrabold sm:text-3xl">
            Halo, {namaGuru}
          </h1>
        </div>
        <Link
          href={`/kelas/${kelas.id}/papan`}
          className="bg-card border-border hover:border-brand/50 focus-visible:ring-ring inline-flex items-center gap-2 rounded-full border px-4 py-2 text-sm font-semibold shadow-xs transition-colors outline-none focus-visible:ring-2"
        >
          <IkonBintang className="size-5" />
          <span className="tabular-nums">{totalBintangBulan} bintang bulan ini</span>
        </Link>
      </div>

      <div className="bg-hero-banner relative overflow-hidden rounded-3xl p-6 text-white shadow-sm sm:p-8">
        <div className="grid items-center gap-6 md:grid-cols-[1.25fr_0.95fr]">
          <div className="space-y-4">
            <div className="flex flex-wrap items-center gap-2">
              <Badge className="bg-white/15 text-white hover:bg-white/20">
                Kelas {kelas.nama_kelas} · Jenjang {kelas.jenjang}
              </Badge>
              {kelas.is_demo && (
                <Badge className="bg-bintang text-ink hover:bg-bintang">Data contoh</Badge>
              )}
            </div>

            <div className="space-y-1">
              <h2 className="font-heading text-2xl font-extrabold text-balance sm:text-3xl">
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
              <div className="max-w-md space-y-1.5">
                <div
                  role="progressbar"
                  aria-label="Progres siswa yang sudah dinilai"
                  aria-valuemin={0}
                  aria-valuemax={100}
                  aria-valuenow={persen}
                  className="h-2.5 overflow-hidden rounded-full bg-white/20"
                >
                  <div
                    className="bg-bintang h-full rounded-full transition-[width] duration-300"
                    style={{ width: `${persen}%` }}
                  />
                </div>
              </div>
            )}

            <div className="flex flex-wrap items-center gap-2.5 pt-1">
              <Button
                asChild
                size="lg"
                className="bg-warm hover:bg-warm/90 h-11 rounded-full px-6 font-semibold text-white"
              >
                <Link
                  href={jumlahSiswa === 0 ? `/kelas/${kelas.id}` : `/sesi/baru?kelas=${kelas.id}`}
                >
                  <Mic className="size-4" aria-hidden="true" />
                  {jumlahSiswa === 0 ? "Tambah siswa" : "Mulai asesmen"}
                </Link>
              </Button>
              {jumlahSiswa > 0 && (
                <Button
                  asChild
                  variant="outline"
                  className="h-11 rounded-full border-white/40 bg-white/10 px-4 text-white hover:bg-white/20 hover:text-white"
                >
                  <a href={`/api/kelas/${kelas.id}/ekspor`} download>
                    <Download className="size-4" aria-hidden="true" /> Ekspor CSV
                  </a>
                </Button>
              )}
            </div>
          </div>

          <div className="relative mx-auto hidden w-full max-w-sm overflow-hidden rounded-2xl border-2 border-white/25 md:block">
            <Image
              src="/ilustrasi/cerita-umum.jpg"
              alt="Ilustrasi siswa membaca cerita bergambar"
              width={640}
              height={360}
              priority
              className="aspect-[16/10] h-full w-full object-cover"
            />
          </div>
        </div>
      </div>

      <PintasanCepat kelasId={kelas.id} />
    </section>
  );
}

function PintasanCepat({ kelasId }: { kelasId: string }) {
  const tautan = [
    {
      href: `/kelas/${kelasId}`,
      judul: "Kelola Kelas",
      keterangan: "Daftar siswa & target",
      ikon: Users,
      latar: "bg-brand-soft",
      teks: "text-brand-ink",
    },
    {
      href: "/teks",
      judul: "Bank Teks",
      keterangan: "Cerita bergambar",
      ikon: BookOpen,
      latar: "bg-warm-soft",
      teks: "text-warm-ink",
    },
    {
      href: `/kelas/${kelasId}/papan`,
      judul: "Papan Proyektor",
      keterangan: "Bintang kelas di layar",
      ikon: Presentation,
      latar: "bg-sky-soft",
      teks: "text-sky-ink",
    },
    {
      href: "/pojok-baca",
      judul: "Pojok Baca",
      keterangan: "Katalog buku anak",
      ikon: Library,
      latar: "bg-lavender-soft",
      teks: "text-lavender-ink",
    },
  ] as const;

  return (
    <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
      {tautan.map(({ href, judul, keterangan, ikon: Ikon, latar, teks }) => (
        <li key={href}>
          <Link
            href={href}
            className={cn(
              "border-border hover:border-brand/40 focus-visible:ring-ring flex items-center gap-3.5 rounded-2xl border p-4 transition-colors outline-none focus-visible:ring-2",
              latar,
            )}
          >
            <span
              className={cn(
                "bg-card flex size-11 shrink-0 items-center justify-center rounded-xl shadow-xs",
                teks,
              )}
            >
              <Ikon className="size-5" aria-hidden="true" />
            </span>
            <span className="min-w-0 flex-1">
              <span className="font-heading text-ink block truncate text-sm font-bold">
                {judul}
              </span>
              <span className="text-muted-foreground block truncate text-xs">{keterangan}</span>
            </span>
            <ChevronRight className="text-muted-foreground size-4 shrink-0" aria-hidden="true" />
          </Link>
        </li>
      ))}
    </ul>
  );
}
