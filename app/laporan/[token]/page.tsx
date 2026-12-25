import type { Metadata } from "next";
import { headers } from "next/headers";
import { BarisBintang } from "@/components/gamifikasi/baris-bintang";
import { IkonBintang } from "@/components/gamifikasi/bintang";
import { Lencana } from "@/components/gamifikasi/lencana";
import { Logo } from "@/components/logo";
import { GrafikRiwayat } from "@/components/siswa/grafik-riwayat";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import type { SesiSkor } from "@/types/gamifikasi";
import { botPratinjau, susunLaporan, tautanAktif } from "@/lib/laporan-ortu";
import type { LaporanOrtu } from "@/types/gamifikasi";
import { createAdminClient, createClient } from "@/lib/supabase/server";
import { bentukTokenSah, hashToken } from "@/lib/token-ortu";

export const dynamic = "force-dynamic";

// Pratinjau tautan tidak boleh memuat nama siswa.
export const metadata: Metadata = {
  title: "Laporan membaca",
  description: "Laporan kelancaran membaca dari guru.",
  robots: { index: false, follow: false },
  referrer: "no-referrer",
};

const fmtTanggal = new Intl.DateTimeFormat("id-ID", {
  dateStyle: "long",
  timeZone: "Asia/Jakarta",
});

type Hasil = { laporan: LaporanOrtu } | { pesan: string };

const TIDAK_BERLAKU: Hasil = {
  pesan: "Tautan ini sudah tidak berlaku. Mintalah tautan baru kepada guru.",
};
const GANGGUAN: Hasil = { pesan: "Laporan belum bisa dibuka. Coba lagi beberapa saat lagi." };

/** Orang yang membuka: bukan bot pratinjau dan bukan guru yang sedang masuk. */
async function dibukaOrangTua() {
  if (botPratinjau((await headers()).get("user-agent"))) return false;
  const supabase = await createClient();
  const { data } = (await supabase?.auth.getUser()) ?? { data: { user: null } };
  return !data.user;
}

/** Dibaca dengan service role karena pembuka tidak punya akun; hanya kolom yang diperlukan. */
async function muat(token: string): Promise<Hasil> {
  if (!bentukTokenSah(token)) return TIDAK_BERLAKU;
  const admin = createAdminClient();
  const { data: tautan, error } = await admin
    .from("tautan_ortu")
    .select("id, siswa_id, kedaluwarsa_pada, dicabut_pada")
    .eq("token_hash", hashToken(token))
    .maybeSingle();
  if (error) return GANGGUAN;
  if (!tautan || !tautanAktif(tautan)) return TIDAK_BERLAKU;

  const { data: siswa, error: galatSiswa } = await admin
    .from("siswa")
    .select(
      `nama_panggilan,
       kelas:kelas_id ( nama_kelas, target_kcpm, is_demo, guru:guru_id ( sekolah ) ),
       sesi_asesmen ( id, tanggal, kcpm, akurasi )`,
    )
    .eq("id", tautan.siswa_id)
    .maybeSingle();
  if (galatSiswa) return GANGGUAN;
  if (!siswa) return TIDAK_BERLAKU;

  const kelas = siswa.kelas as unknown as {
    nama_kelas: string;
    target_kcpm: number | null;
    is_demo: boolean;
    guru: { sekolah: string | null } | null;
  };
  const sesi = siswa.sesi_asesmen as SesiSkor[];
  const terakhir = [...sesi].sort((a, b) => Date.parse(b.tanggal) - Date.parse(a.tanggal))[0];
  if (!terakhir) return TIDAK_BERLAKU;

  const { data: kata, error: galatKata } = await admin
    .from("detail_kata")
    .select("kata_acuan")
    .eq("sesi_id", terakhir.id)
    .in("label", ["salah", "terlewat"])
    .order("urutan");
  if (galatKata) return GANGGUAN;

  const laporan = susunLaporan({
    siswa,
    kelas,
    sekolah: kelas.guru?.sekolah ?? null,
    sesi,
    kataSulit: kata.map((k) => k.kata_acuan as string),
  });
  if (!laporan) return TIDAK_BERLAKU;

  if (await dibukaOrangTua()) {
    await admin
      .from("tautan_ortu")
      .update({ terakhir_dibuka: new Date().toISOString() })
      .eq("id", tautan.id);
  }
  return { laporan };
}

/** Laporan membaca satu siswa untuk orang tua (F11 + tata letak laporan capaian Gambar 2). */
export default async function LaporanPage({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  const hasil = await muat(token);
  return (
    <div className="bg-background min-h-dvh">
      <header className="bg-card border-border border-b">
        <div className="mx-auto flex h-16 max-w-2xl items-center justify-between px-4">
          <Logo />
          <span className="bg-brand-soft text-brand-ink rounded-full px-3 py-1 text-xs font-semibold">
            Laporan Orang Tua
          </span>
        </div>
      </header>
      {"laporan" in hasil ? (
        <IsiLaporan l={hasil.laporan} />
      ) : (
        <main className="mx-auto max-w-md px-4 py-20 text-center">
          <h1 className="font-heading text-2xl font-bold">Laporan tidak dapat dibuka</h1>
          <p className="text-muted-foreground mt-3">{hasil.pesan}</p>
        </main>
      )}
    </div>
  );
}

function IsiLaporan({ l }: { l: LaporanOrtu }) {
  const { terakhir, target } = l;
  const persenTarget = target ? Math.min(100, Math.round((terakhir.kcpm / target) * 100)) : null;
  const capaiTarget = target !== null && terakhir.kcpm >= target;

  return (
    <main className="mx-auto max-w-2xl space-y-5 px-4 py-6 sm:py-8">
      {/* Banner capaian utama (mengacu area ungu "laporan capaian" Gambar 2). */}
      <section
        aria-labelledby="judul-laporan"
        className="bg-hero-banner rounded-3xl p-6 text-white shadow-sm"
      >
        <div className="flex items-start justify-between gap-4">
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center gap-2">
              <p className="text-xs font-semibold tracking-wide text-white/80 uppercase">
                Laporan Capaian Membaca
              </p>
              {l.contoh && (
                <Badge className="bg-bintang text-ink hover:bg-bintang">Data contoh</Badge>
              )}
            </div>
            <h1 id="judul-laporan" className="font-heading text-2xl font-extrabold sm:text-3xl">
              {capaiTarget ? `Hebat, ${l.nama}!` : `Terus semangat, ${l.nama}!`}
            </h1>
            <p className="text-sm text-white/85">
              Kelas {l.kelas}
              {l.sekolah && ` · ${l.sekolah}`}
            </p>
          </div>
          <div className="flex size-14 shrink-0 items-center justify-center rounded-2xl bg-white/15">
            <IkonBintang className="size-9" />
          </div>
        </div>

        {persenTarget !== null && target !== null && (
          <div className="mt-5 space-y-1.5">
            <div className="flex items-center justify-between text-xs font-medium text-white/90">
              <span>Progres menuju target kelas ({target} KCPM)</span>
              <span className="tabular-nums">{persenTarget}%</span>
            </div>
            <div
              role="progressbar"
              aria-label="Progres KCPM terhadap target kelas"
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={persenTarget}
              className="h-2.5 overflow-hidden rounded-full bg-white/20"
            >
              <div
                className="bg-bintang h-full rounded-full"
                style={{ width: `${persenTarget}%` }}
              />
            </div>
          </div>
        )}
      </section>

      {/* 3 kartu metrik utama sejajar (seperti Gambar 2 laporan capaian). */}
      <div className="grid grid-cols-3 gap-3">
        <KartuMetrik judul="KCPM" nilai={String(terakhir.kcpm)} nada="brand" />
        <KartuMetrik
          judul="Akurasi"
          nilai={`${terakhir.akurasi.toLocaleString("id-ID")}%`}
          nada="sky"
        />
        <KartuMetrik judul="Sesi" nilai={String(l.grafik.length)} nada="warm" />
      </div>

      <Card className="rounded-3xl">
        <CardContent className="flex flex-wrap items-center justify-between gap-3 py-4">
          <div className="space-y-0.5">
            <p className="font-heading text-sm font-bold">
              Bintang sesi terakhir ({fmtTanggal.format(new Date(terakhir.tanggal))})
            </p>
            <p className="text-muted-foreground text-xs">
              KCPM = jumlah kata yang dibaca benar dalam satu menit.
            </p>
          </div>
          <BarisBintang jumlah={terakhir.bintang} ukuran="size-7" />
        </CardContent>
      </Card>

      <Card className="rounded-3xl">
        <CardHeader>
          <CardTitle>Perkembangan</CardTitle>
          <CardDescription>
            {l.grafik.length === 1
              ? "KCPM pada sesi pertama."
              : `KCPM pada ${l.grafik.length} sesi terakhir.`}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <GrafikRiwayat
            sesi={l.grafik.map((g, i) => ({ ...g, id: String(i), judulTeks: null }))}
            ukuran="kcpm"
            target={target}
            bacaSaja
          />
        </CardContent>
      </Card>

      {l.kataLatihan.length > 0 && (
        <Card className="rounded-3xl">
          <CardHeader>
            <CardTitle>Kata yang perlu dilatih</CardTitle>
            <CardDescription>Dari sesi terakhir. Bacalah bersama-sama di rumah.</CardDescription>
          </CardHeader>
          <CardContent>
            <ul className="flex flex-wrap gap-2">
              {l.kataLatihan.map((k) => (
                <li
                  key={k}
                  className="bg-warm-soft text-warm-ink font-reading rounded-xl px-3.5 py-1.5 text-lg font-medium"
                >
                  {k}
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>
      )}

      <Card className="rounded-3xl">
        <CardHeader>
          <CardTitle>Ide latihan di rumah</CardTitle>
        </CardHeader>
        <CardContent>
          <ol className="list-decimal space-y-2 pl-5 text-sm leading-relaxed">
            {l.saran.map((s) => (
              <li key={s}>{s}</li>
            ))}
          </ol>
        </CardContent>
      </Card>

      <Card className="rounded-3xl">
        <CardHeader>
          <CardTitle>Lencana kemajuan</CardTitle>
          <CardDescription>
            Diperoleh dari kemajuan {l.nama} sendiri, bukan dibandingkan dengan teman.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <ul className="grid gap-4 sm:grid-cols-2">
            {l.lencana.map((kode) => (
              <li key={kode} className="bg-secondary/50 rounded-2xl p-3">
                <Lencana kode={kode} />
              </li>
            ))}
          </ul>
        </CardContent>
      </Card>

      <p className="text-muted-foreground pb-6 text-center text-sm">
        Laporan ini dibagikan oleh guru {l.nama}. Mohon tidak meneruskan tautannya.
      </p>
    </main>
  );
}

function KartuMetrik({
  judul,
  nilai,
  nada,
}: {
  judul: string;
  nilai: string;
  nada: "brand" | "sky" | "warm";
}) {
  const warna =
    nada === "brand"
      ? "bg-brand-soft/60 text-brand-ink"
      : nada === "sky"
        ? "bg-sky-soft/70 text-sky-ink"
        : "bg-warm-soft/70 text-warm-ink";

  return (
    <Card className="rounded-2xl py-4 text-center">
      <CardContent className="space-y-1 px-2">
        <p className={`mx-auto inline-flex rounded-full px-2.5 py-0.5 text-[11px] font-bold ${warna}`}>
          {judul}
        </p>
        <p className="font-heading text-ink text-2xl font-extrabold tabular-nums sm:text-3xl">
          {nilai}
        </p>
      </CardContent>
    </Card>
  );
}
