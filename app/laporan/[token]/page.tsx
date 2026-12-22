import type { Metadata } from "next";
import { headers } from "next/headers";
import { BarisBintang } from "@/components/gamifikasi/bintang";
import { Lencana } from "@/components/gamifikasi/lencana";
import { Logo } from "@/components/logo";
import { GrafikRiwayat } from "@/components/siswa/grafik-riwayat";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import type { SesiSkor } from "@/lib/gamifikasi";
import { botPratinjau, susunLaporan, tautanAktif, type LaporanOrtu } from "@/lib/laporan-ortu";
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

/** Laporan membaca satu siswa untuk orang tua (F11): publik lewat tautan rahasia, baca-saja. */
export default async function LaporanPage({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  const hasil = await muat(token);
  return (
    <div className="bg-secondary/40 min-h-dvh">
      <header className="bg-background border-b">
        <div className="mx-auto flex h-16 max-w-2xl items-center px-4">
          <Logo />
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
  return (
    <main className="mx-auto max-w-2xl space-y-5 px-4 py-6 sm:py-8">
      <div className="space-y-1">
        <div className="flex flex-wrap items-center gap-2">
          <h1 className="font-heading text-2xl font-bold sm:text-3xl">Laporan membaca {l.nama}</h1>
          {l.contoh && <Badge variant="secondary">Data contoh</Badge>}
        </div>
        <p className="text-muted-foreground">
          Kelas {l.kelas}
          {l.sekolah && ` · ${l.sekolah}`}
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Sesi terakhir</CardTitle>
          <CardDescription>{fmtTanggal.format(new Date(terakhir.tanggal))}</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <p className="font-heading text-4xl font-extrabold tabular-nums">{terakhir.kcpm}</p>
              <p className="font-medium">KCPM</p>
              {target !== null && (
                <p className="text-muted-foreground text-sm">
                  {terakhir.kcpm >= target
                    ? `Sudah mencapai target kelas (${target})`
                    : `Target kelas ${target}`}
                </p>
              )}
            </div>
            <div>
              <p className="font-heading text-4xl font-extrabold tabular-nums">
                {terakhir.akurasi.toLocaleString("id-ID")}%
              </p>
              <p className="font-medium">Akurasi</p>
              <p className="text-muted-foreground text-sm">kata yang dibaca benar</p>
            </div>
          </div>
          <BarisBintang jumlah={terakhir.bintang} ukuran="size-7" />
          <p className="text-muted-foreground border-t pt-3 text-sm">
            KCPM = jumlah kata yang dibaca benar dalam satu menit.
          </p>
        </CardContent>
      </Card>

      <Card>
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
        <Card>
          <CardHeader>
            <CardTitle>Kata yang perlu dilatih</CardTitle>
            <CardDescription>Dari sesi terakhir. Bacalah bersama-sama di rumah.</CardDescription>
          </CardHeader>
          <CardContent>
            <ul className="flex flex-wrap gap-2">
              {l.kataLatihan.map((k) => (
                <li key={k} className="bg-secondary font-reading rounded-md px-3 py-1.5 text-lg">
                  {k}
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>
      )}

      <Card>
        <CardHeader>
          <CardTitle>Ide latihan di rumah</CardTitle>
        </CardHeader>
        <CardContent>
          <ol className="list-decimal space-y-2 pl-5">
            {l.saran.map((s) => (
              <li key={s}>{s}</li>
            ))}
          </ol>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Lencana</CardTitle>
          <CardDescription>
            Diperoleh dari kemajuan {l.nama} sendiri, bukan dibandingkan dengan teman.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <ul className="grid gap-4 sm:grid-cols-2">
            {l.lencana.map((kode) => (
              <li key={kode}>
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
