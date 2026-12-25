import { ArrowLeft, BookOpenCheck, Sparkles, Users } from "lucide-react";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { KartuBintangKelas } from "@/components/gamifikasi/kartu-bintang-kelas";
import { KartuPalingBerkembang } from "@/components/gamifikasi/kartu-paling-berkembang";
import { MaskotBuku } from "@/components/gamifikasi/maskot-buku";
import { PapanCeritaKelas } from "@/components/gamifikasi/papan-cerita-kelas";
import { PapanLencanaKelas } from "@/components/gamifikasi/papan-lencana-kelas";
import { TombolLayarPenuh } from "@/components/gamifikasi/tombol-layar-penuh";
import { BlurText } from "@/components/reactbits/blur-text";
import { ClickSpark } from "@/components/reactbits/click-spark";
import { CountUp } from "@/components/reactbits/count-up";
import { SpotlightCard } from "@/components/reactbits/spotlight-card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { bintangKelas, namaBulan, palingBerkembang } from "@/lib/gamifikasi";
import { ringkasPapanKelas } from "@/lib/papan-kelas";
import { createClient } from "@/lib/supabase/server";
import type { SesiPapan } from "@/types/asesmen";

export const metadata: Metadata = { title: "Papan kelas" };

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/** Papan kelas untuk proyektor (F10). RLS memastikan hanya guru pemilik kelas yang membukanya. */
export default async function PapanKelasPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!UUID.test(id)) notFound();
  const supabase = await createClient();
  if (!supabase) notFound();

  const [{ data: kelas }, { data: siswa }, { data: sesi }] = await Promise.all([
    supabase
      .from("kelas")
      .select("id, nama_kelas, target_kcpm, target_bintang, is_demo")
      .eq("id", id)
      .maybeSingle(),
    supabase.from("siswa").select("id, nama_panggilan").eq("kelas_id", id),
    supabase
      .from("sesi_asesmen")
      .select("id, siswa_id, tanggal, kcpm, akurasi, jumlah_benar, teks:teks_id(id, judul, jenjang), siswa!inner(kelas_id)")
      .eq("siswa.kelas_id", id),
  ]);
  if (!kelas) notFound();

  const daftarSiswa = siswa ?? [];
  const daftarSesi = (sesi ?? []) as unknown as SesiPapan[];
  const ringkasan = ringkasPapanKelas(
    daftarSiswa.map((s) => s.id),
    daftarSesi,
    kelas.target_kcpm,
  );

  return (
    <ClickSpark>
      <main className="bg-perayaan relative min-h-dvh overflow-hidden px-4 py-6 sm:px-10 sm:py-10">
        <div aria-hidden="true" className="pointer-events-none fixed inset-0">
          <Image
            src="/ilustrasi/hero-lanskap.jpg"
            alt=""
            fill
            sizes="100vw"
            className="object-cover object-bottom opacity-20"
          />
          <div className="from-perayaan/95 via-perayaan/88 to-brand-soft/85 absolute inset-0 bg-gradient-to-b" />
        </div>

        <div className="relative mx-auto max-w-7xl space-y-6 sm:space-y-8">
          <header className="flex flex-wrap items-center gap-4">
            <MaskotBuku className="w-20 sm:w-24" />
            <div className="min-w-0 flex-1 space-y-1">
              <h1 className="font-heading flex flex-wrap items-center gap-3 text-3xl font-extrabold tracking-[-0.025em] sm:text-5xl">
                <BlurText text={`Kelas ${kelas.nama_kelas}`} />
                {kelas.is_demo && <Badge variant="secondary" className="rounded-full">Data contoh</Badge>}
              </h1>
              <p className="text-muted-foreground text-base font-medium sm:text-lg">
                {ringkasan.pesanSemangat}
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <TombolLayarPenuh />
              <Button asChild variant="outline" className="bg-card/90 h-11 rounded-full px-4 font-semibold">
                <Link href={`/dasbor?kelas=${kelas.id}`}>
                  <ArrowLeft className="size-4" aria-hidden="true" /> Dasbor
                </Link>
              </Button>
            </div>
          </header>

          <section aria-label="Capaian bersama kelas" className="grid gap-4 sm:grid-cols-3">
            <SpotlightCard spotlightColor="rgba(46, 125, 71, 0.14)" className="bg-card border-border rounded-3xl border p-6 shadow-xs">
              <p className="text-muted-foreground flex items-center gap-2 text-sm font-semibold">
                <BookOpenCheck className="text-brand size-5" aria-hidden="true" /> Total Sesi Membaca
              </p>
              <p className="font-heading text-ink mt-2 text-4xl font-extrabold tabular-nums sm:text-5xl">
                <CountUp to={ringkasan.totalSesi} duration={0.9} />
              </p>
              <p className="text-muted-foreground mt-1 text-sm">sesi tuntas bersama</p>
            </SpotlightCard>

            <SpotlightCard spotlightColor="rgba(217, 119, 32, 0.14)" className="bg-card border-border rounded-3xl border p-6 shadow-xs">
              <p className="text-muted-foreground flex items-center gap-2 text-sm font-semibold">
                <Sparkles className="text-warm size-5" aria-hidden="true" /> Kata Berhasil Dibaca
              </p>
              <p className="font-heading text-ink mt-2 text-4xl font-extrabold tabular-nums sm:text-5xl">
                <CountUp to={ringkasan.totalKataBenar} duration={1.1} />
              </p>
              <p className="text-muted-foreground mt-1 text-sm">kata diucapkan dengan tepat</p>
            </SpotlightCard>

            <SpotlightCard spotlightColor="rgba(45, 134, 198, 0.14)" className="bg-card border-border rounded-3xl border p-6 shadow-xs">
              <p className="text-muted-foreground flex items-center gap-2 text-sm font-semibold">
                <Users className="text-sky-brand size-5" aria-hidden="true" /> Pembaca Aktif
              </p>
              <p className="font-heading text-ink mt-2 text-4xl font-extrabold tabular-nums sm:text-5xl">
                <CountUp to={ringkasan.siswaAktif} duration={0.9} />
                <span className="text-muted-foreground text-2xl font-bold"> / {ringkasan.totalSiswa}</span>
              </p>
              <p className="text-muted-foreground mt-1 text-sm">teman sudah ikut membaca</p>
            </SpotlightCard>
          </section>

          <section className="grid items-stretch gap-6 lg:grid-cols-2">
            <KartuBintangKelas
              besar
              bulan={namaBulan()}
              bintang={bintangKelas(daftarSesi, daftarSiswa.length, kelas.target_bintang)}
            />
            <KartuPalingBerkembang besar siswa={palingBerkembang(daftarSiswa, daftarSesi)} />
          </section>

          <section className="grid items-start gap-6 lg:grid-cols-2">
            <PapanLencanaKelas koleksi={ringkasan.koleksiLencana} />
            <PapanCeritaKelas cerita={ringkasan.ceritaDitaklukkan} />
          </section>
        </div>
      </main>
    </ClickSpark>
  );
}
