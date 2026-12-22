import {
  ArrowRight,
  BookOpenCheck,
  ChartLine,
  Clock,
  Mic,
  MousePointerClick,
  ShieldCheck,
  Sparkles,
  Users,
} from "lucide-react";
import Link from "next/link";
import { Logo } from "@/components/logo";
import { LompatKonten } from "@/components/lompat-konten";
import { SampulBuku } from "@/components/pojok-baca/sampul-buku";
import { KepalaSitus } from "@/components/situs/kepala-situs";
import { Button } from "@/components/ui/button";
import { labelJenjang } from "@/lib/buku";
import { GAYA_LABEL } from "@/lib/gaya-kata";
import { ambilBuku } from "@/lib/koleksi-buku";
import type { Label } from "@/lib/scoring";
import { createClient } from "@/lib/supabase/server";
import { cn } from "@/lib/utils";

/** Halaman pengenalan (F1): masalah literasi, cara kerja, manfaat, dan ajakan masuk/daftar. */
export default async function Beranda() {
  const supabase = await createClient();
  const masuk = supabase ? Boolean((await supabase.auth.getUser()).data.user) : false;

  return (
    <div className="flex min-h-dvh flex-col">
      <LompatKonten />
      <KepalaSitus masuk={masuk} />
      <main id="konten" tabIndex={-1} className="flex-1 outline-none">
        <Hero masuk={masuk} />
        <Masalah />
        <CaraKerja />
        <Manfaat />
        <PojokBaca />
        <Ajakan masuk={masuk} />
      </main>
      <Kaki />
    </div>
  );
}

function Hero({ masuk }: { masuk: boolean }) {
  return (
    <section className="relative overflow-hidden">
      <div
        aria-hidden="true"
        className="bg-accent absolute -top-40 -right-40 size-[36rem] rounded-full opacity-70 blur-3xl"
      />
      <div className="relative mx-auto grid w-full max-w-6xl items-center gap-12 px-4 py-14 md:py-20 lg:grid-cols-[1.05fr_1fr]">
        <div className="space-y-6">
          <p className="text-brand bg-accent inline-flex items-center gap-2 rounded-full px-3 py-1 text-sm font-semibold">
            <Sparkles className="size-4" aria-hidden="true" /> Untuk guru Sekolah Dasar
          </p>
          <h1 className="font-heading text-4xl leading-[1.1] font-extrabold text-balance sm:text-5xl lg:text-6xl">
            Ukur kelancaran membaca siswa dalam <span className="text-brand">satu menit</span>.
          </h1>
          <p className="text-muted-foreground max-w-xl text-lg text-pretty">
            Siswa membaca nyaring, LancarBaca mendengarkan dan menyorot setiap kata secara langsung,
            lalu menghitung kata benar per menit (KCPM) dan akurasi. Guru tinggal memeriksa,
            mengoreksi bila perlu, dan menyimpan.
          </p>
          <div className="flex flex-wrap gap-3">
            <Button asChild size="lg" className="h-12 px-6 text-base">
              <Link href={masuk ? "/sesi/baru" : "/daftar"}>
                {masuk ? "Mulai asesmen" : "Daftar sebagai guru"} <ArrowRight />
              </Link>
            </Button>
            <Button asChild size="lg" variant="outline" className="h-12 px-6 text-base">
              <Link href="/coba">
                <Mic /> Coba tanpa akun
              </Link>
            </Button>
          </div>
          <p className="text-muted-foreground text-sm">
            Gratis · Tanpa rekaman suara · Berjalan di Chrome, Edge, dan Safari iPhone
          </p>
        </div>
        <ContohSesi />
      </div>
    </section>
  );
}

/** Ilustrasi statis layar sesi membaca, memakai gaya sorotan kata yang sama dengan aplikasi. */
function ContohSesi() {
  const kalimat: [string, Label][] = [
    ["Saat", "benar"],
    ["libur", "benar"],
    ["sekolah,", "benar"],
    ["Sinta", "benar"],
    ["dan", "benar"],
    ["keluarganya", "salah"],
    ["berlibur", "benar"],
    ["ke", "benar"],
    ["sebuah", "terlewat"],
    ["pulau", "benar"],
    ["kecil.", "benar"],
    ["Mereka", "benar"],
    ["naik", "benar"],
    ["perahu", "belum_dibaca"],
    ["motor", "belum_dibaca"],
    ["dari", "belum_dibaca"],
    ["pelabuhan.", "belum_dibaca"],
  ];
  return (
    <figure
      className="bg-card relative rounded-2xl border p-5 shadow-xl shadow-black/5 sm:p-7"
      aria-label="Contoh layar sesi membaca: kata benar bergaris bawah hijau, kata salah bergaris bawah bergelombang merah, kata terlewat dicoret."
    >
      <div className="mb-5 flex items-center justify-between text-sm">
        <span className="text-muted-foreground">Kelas 3A · Liburan di Pulau Kecil</span>
        <span className="bg-ink inline-flex items-center gap-1.5 rounded-full px-3 py-1 font-semibold text-white tabular-nums">
          <span className="bg-brand size-2 animate-pulse rounded-full motion-reduce:animate-none" />
          00.42
        </span>
      </div>
      <p className="font-reading flex flex-wrap gap-x-[0.35em] gap-y-2 text-2xl leading-relaxed sm:text-[1.75rem]">
        {kalimat.map(([kata, label], i) => (
          <span key={i} className={GAYA_LABEL[label]}>
            {kata}
          </span>
        ))}
      </p>
      <div className="mt-6 grid grid-cols-3 gap-3 border-t pt-5 text-center">
        {[
          ["KCPM", "78"],
          ["Akurasi", "92%"],
          ["Target", "81"],
        ].map(([label, nilai]) => (
          <div key={label}>
            <p className="font-heading text-2xl font-extrabold tabular-nums">{nilai}</p>
            <p className="text-muted-foreground text-xs">{label}</p>
          </div>
        ))}
      </div>
      <figcaption className="text-muted-foreground mt-4 flex flex-wrap justify-center gap-x-4 gap-y-1 text-xs">
        {(["benar", "salah", "terlewat"] as const).map((l) => (
          <span key={l} className="inline-flex items-center gap-1.5">
            <span className={cn("font-reading text-sm", GAYA_LABEL[l])}>kata</span>
            {l === "benar" ? "Benar" : l === "salah" ? "Salah" : "Terlewat"}
          </span>
        ))}
      </figcaption>
    </figure>
  );
}

function Judul({ id, kecil, children }: { id: string; kecil: string; children: React.ReactNode }) {
  return (
    <div className="max-w-2xl space-y-3">
      <p className="text-brand text-sm font-semibold tracking-wide uppercase">{kecil}</p>
      <h2 id={id} className="font-heading text-3xl font-extrabold text-balance sm:text-4xl">
        {children}
      </h2>
    </div>
  );
}

function Masalah() {
  const data = [
    {
      angka: "25%",
      isi: "siswa Indonesia usia 15 tahun yang mencapai kemahiran membaca minimum (Level 2). Rata-rata negara OECD 74%.",
      sumber: "PISA 2022 · OECD (2023)",
    },
    {
      angka: "±10,6 bulan",
      isi: "kehilangan belajar bahasa siswa SD antara 2019 dan 2023. Siswa dari 20% keluarga termiskin tertinggal sekitar dua tahun.",
      sumber: "Bank Dunia · Hata dkk. (2024)",
    },
    {
      angka: "> 1 jam",
      isi: "pelajaran untuk tes membaca satu menit secara manual di kelas berisi 30 siswa: stopwatch, lembar coretan, hitung skor satu per satu.",
      sumber: "Perhitungan tim",
    },
  ];
  return (
    <section
      id="masalah"
      aria-labelledby="judul-masalah"
      className="bg-ink scroll-mt-16 text-white"
    >
      <div className="mx-auto w-full max-w-6xl space-y-10 px-4 py-16 md:py-20">
        <div className="max-w-2xl space-y-3">
          <p className="text-sm font-semibold tracking-wide text-[#ff8a8d] uppercase">Masalah</p>
          <h2
            id="judul-masalah"
            className="font-heading text-3xl font-extrabold text-balance sm:text-4xl"
          >
            Kesulitan membaca sudah terlihat sejak SD, tetapi sulit diukur rutin.
          </h2>
          <p className="text-pretty text-white/75">
            Kelancaran membaca nyaring adalah penanda awal kesulitan membaca. Masalahnya, tes ini
            memakan waktu, skornya bergantung pada ketelitian penilai, dan hasil di kertas jarang
            menjadi rekam jejak.
          </p>
        </div>
        <dl className="grid gap-4 md:grid-cols-3">
          {data.map((d) => (
            <div key={d.angka} className="rounded-2xl bg-white/[0.06] p-6 ring-1 ring-white/10">
              <dt className="font-heading text-4xl font-extrabold">{d.angka}</dt>
              <dd className="mt-3 space-y-3">
                <p className="text-white/80">{d.isi}</p>
                <p className="text-xs text-white/55">{d.sumber}</p>
              </dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}

function CaraKerja() {
  const langkah = [
    {
      ikon: Users,
      judul: "Pilih siswa dan teks",
      isi: "Pakai teks bawaan per jenjang atau tulis teks sendiri yang sesuai materi kelas.",
    },
    {
      ikon: Mic,
      judul: "Siswa membaca 60 detik",
      isi: "Setiap kata disorot langsung saat dibaca: benar, salah, atau terlewat.",
    },
    {
      ikon: MousePointerClick,
      judul: "Guru memeriksa",
      isi: "Klik kata untuk mengoreksi label. KCPM dan akurasi dihitung ulang seketika.",
    },
    {
      ikon: ChartLine,
      judul: "Pantau perkembangan",
      isi: "Dasbor kelas, riwayat tiap siswa, daftar yang perlu perhatian, dan ekspor CSV.",
    },
  ];
  return (
    <section
      id="cara-kerja"
      aria-labelledby="judul-cara-kerja"
      className="mx-auto w-full max-w-6xl scroll-mt-16 space-y-10 px-4 py-16 md:py-20"
    >
      <Judul id="judul-cara-kerja" kecil="Cara kerja">
        Satu siswa, sekitar dua menit.
      </Judul>
      <ol className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {langkah.map(({ ikon: Ikon, ...l }, i) => (
          <li key={l.judul} className="bg-card relative rounded-2xl border p-6">
            <span
              aria-hidden="true"
              className="text-muted-foreground/40 font-heading absolute top-4 right-5 text-4xl font-extrabold"
            >
              {i + 1}
            </span>
            <span className="bg-accent text-brand mb-4 inline-flex size-11 items-center justify-center rounded-xl">
              <Ikon className="size-5" aria-hidden="true" />
            </span>
            <h3 className="font-heading text-lg font-bold">{l.judul}</h3>
            <p className="text-muted-foreground mt-2 text-sm">{l.isi}</p>
          </li>
        ))}
      </ol>
    </section>
  );
}

function Manfaat() {
  const daftar = [
    {
      ikon: Clock,
      judul: "Hemat waktu guru",
      isi: "Tanpa stopwatch dan lembar coretan. Skor langsung jadi dan tersimpan per siswa.",
    },
    {
      ikon: BookOpenCheck,
      judul: "Skor yang bisa dijelaskan",
      isi: "Setiap kata punya label yang terlihat dan dapat dikoreksi. Server menghitung ulang skor sebelum menyimpan.",
    },
    {
      ikon: ChartLine,
      judul: "Target berbasis penelitian",
      isi: "Target bawaan kelas 2–4 (66, 81, 122 KCPM) dari studi siswa SD di Surakarta, tetap dapat disesuaikan guru.",
    },
    {
      ikon: ShieldCheck,
      judul: "Data anak terlindungi",
      isi: "Tanpa rekaman suara dan tanpa akun siswa. Hanya nama panggilan dan nomor absen, terlihat oleh gurunya, dan oleh orang tua bila guru membagikan tautan laporan.",
    },
  ];
  return (
    <section
      id="manfaat"
      aria-labelledby="judul-manfaat"
      className="bg-secondary/60 scroll-mt-16 border-y"
    >
      <div className="mx-auto grid w-full max-w-6xl gap-10 px-4 py-16 md:py-20 lg:grid-cols-[1fr_1.4fr]">
        <div className="space-y-4">
          <Judul id="judul-manfaat" kecil="Manfaat">
            Data membaca yang rapi, tanpa menambah beban guru.
          </Judul>
          <p className="text-muted-foreground text-pretty">
            Pengenalan suara otomatis menjanjikan untuk menilai kelancaran membaca. Pada rekaman
            siswa di Ghana, skor dari model Whisper berkorelasi r = 0,98 dengan penilai ahli (Henkel
            dkk., 2025). LancarBaca menerapkan gagasan serupa untuk teks berbahasa Indonesia dengan
            pengenalan suara bawaan peramban. Akurasinya pada suara anak Indonesia masih perlu
            diuji, karena itu guru selalu memeriksa hasilnya.
          </p>
        </div>
        <ul className="grid gap-4 sm:grid-cols-2">
          {daftar.map(({ ikon: Ikon, ...m }) => (
            <li key={m.judul} className="bg-card rounded-2xl border p-6">
              <Ikon className="text-brand mb-3 size-6" aria-hidden="true" />
              <h3 className="font-heading font-bold">{m.judul}</h3>
              <p className="text-muted-foreground mt-2 text-sm">{m.isi}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

/** Cuplikan katalog buku; dilewati bila koleksinya kosong atau gagal dimuat. */
async function PojokBaca() {
  const buku = (await ambilBuku().catch(() => [])).filter((b) => b.sampul_url).slice(0, 4);
  if (buku.length === 0) return null;
  return (
    <section
      id="pojok-baca"
      aria-labelledby="judul-pojok-baca"
      className="mx-auto w-full max-w-6xl scroll-mt-16 space-y-10 px-4 pt-16 md:pt-20"
    >
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="space-y-3">
          <Judul id="judul-pojok-baca" kecil="Pojok Baca">
            Buku cerita gratis untuk latihan di rumah.
          </Judul>
          <p className="text-muted-foreground max-w-2xl">
            Anak dan orang tua bisa langsung memilih buku tanpa akun. Bukunya dibaca di situs
            sumber.
          </p>
        </div>
        <Button asChild variant="outline" size="lg" className="h-12 px-6 text-base">
          <Link href="/pojok-baca">
            Lihat semua buku <ArrowRight />
          </Link>
        </Button>
      </div>
      <ul className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {buku.map((b) => (
          <li key={b.id} className="bg-card space-y-3 rounded-2xl border p-3 sm:p-4">
            <SampulBuku judul={b.judul} url={b.sampul_url} />
            <div>
              <h3 className="font-heading font-bold">{b.judul}</h3>
              {b.penulis && <p className="text-muted-foreground text-xs">{b.penulis}</p>}
              <p className="text-muted-foreground mt-1 text-xs">
                {labelJenjang(b.jenjang_min, b.jenjang_maks)}
                {b.lisensi && ` · ${b.lisensi}`}
              </p>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}

function Ajakan({ masuk }: { masuk: boolean }) {
  return (
    <section
      aria-labelledby="judul-ajakan"
      className="mx-auto w-full max-w-6xl px-4 py-16 md:py-20"
    >
      <div className="bg-brand relative overflow-hidden rounded-3xl px-6 py-12 text-center text-white sm:px-12">
        <div
          aria-hidden="true"
          className="absolute -bottom-24 -left-16 size-72 rounded-full bg-white/10 blur-2xl"
        />
        <h2
          id="judul-ajakan"
          className="font-heading relative text-3xl font-extrabold text-balance sm:text-4xl"
        >
          Mulai asesmen pertama hari ini.
        </h2>
        <p className="relative mx-auto mt-3 max-w-xl text-white">
          Buat kelas, tempel daftar nama siswa, dan jalankan sesi membaca pertama dalam beberapa
          menit.
        </p>
        <div className="relative mt-8 flex flex-wrap justify-center gap-3">
          <Button
            asChild
            size="lg"
            className="text-brand h-12 bg-white px-6 text-base hover:bg-white/90"
          >
            <Link href={masuk ? "/dasbor" : "/daftar"}>
              {masuk ? "Buka dasbor" : "Daftar sebagai guru"} <ArrowRight />
            </Link>
          </Button>
          {!masuk && (
            <Button
              asChild
              size="lg"
              variant="outline"
              className="h-12 border-white/60 bg-transparent px-6 text-base text-white hover:bg-white/10 hover:text-white"
            >
              <Link href="/masuk">Sudah punya akun? Masuk</Link>
            </Button>
          )}
        </div>
      </div>
    </section>
  );
}

function Kaki() {
  return (
    <footer className="border-t">
      <div className="text-muted-foreground mx-auto grid w-full max-w-6xl gap-8 px-4 py-10 text-sm md:grid-cols-[1fr_1.6fr]">
        <div className="space-y-3">
          <Logo />
          <p>
            Karya Tim Dak Lemak Eror, Universitas Multi Data Palembang, untuk IT Competition 2026
            cabang Web Development.
          </p>
        </div>
        <div className="space-y-2">
          <p className="text-foreground font-semibold">Rujukan</p>
          <ul className="space-y-1.5 text-xs leading-relaxed">
            <li>
              Hata, A., Kim, S., &amp; Nomura, S. (2024).{" "}
              <i>Learning in the shadow of the pandemic</i>. World Bank. doi:10.1596/42393
            </li>
            <li>
              Henkel, O. dkk. (2025). Supporting literacy assessment in West Africa.{" "}
              <i>Int. J. of Artificial Intelligence in Education, 35</i>(1), 282–303.
            </li>
            <li>
              Kusumaningtyas, S., Susanti, N., &amp; Setyawan, D. A. (2025). Analisis kelancaran
              membaca siswa kelas 2–4 sekolah dasar. <i>JRPD, 6</i>(1), 81–89.
            </li>
            <li>
              OECD. (2023). <i>PISA 2022 results (Volume I)</i>. OECD Publishing.
              doi:10.1787/53f23881-en
            </li>
          </ul>
        </div>
      </div>
    </footer>
  );
}
