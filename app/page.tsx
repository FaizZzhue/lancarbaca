import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { BagianAjakan, JudulBagian, KakiBeranda } from "@/components/landing/bagian-beranda";
import { HeroInteraktif } from "@/components/landing/hero-interaktif";
import { InfografisLiterasi } from "@/components/landing/infografis-literasi";
import { PeranInteraktif } from "@/components/landing/peran-interaktif";
import { PetaPetualangan } from "@/components/landing/peta-petualangan";
import { LompatKonten } from "@/components/lompat-konten";
import { SampulBuku } from "@/components/pojok-baca/sampul-buku";
import { KepalaSitus } from "@/components/situs/kepala-situs";
import { Button } from "@/components/ui/button";
import { labelJenjang } from "@/lib/buku";
import { ambilBuku } from "@/lib/koleksi-buku";
import { createClient } from "@/lib/supabase/server";

/** Halaman pengenalan LancarBaca (F1): hero ilustrasi interaktif & bagian non-template. */
export default async function Beranda() {
  const supabase = await createClient();
  const masuk = supabase ? Boolean((await supabase.auth.getUser()).data.user) : false;

  return (
    <div className="flex min-h-dvh flex-col">
      <LompatKonten />
      <KepalaSitus masuk={masuk} diAtasHero />
      <main id="konten" tabIndex={-1} className="flex-1 outline-none">
        <HeroInteraktif masuk={masuk} />
        <PetaPetualangan />
        <InfografisLiterasi />
        <PeranInteraktif />
        <CuplikanPojokBaca />
        <BagianAjakan masuk={masuk} />
      </main>
      <KakiBeranda />
    </div>
  );
}

/** Cuplikan rak buku cerita gratis; dilewati bila koleksinya kosong atau gagal dimuat. */
async function CuplikanPojokBaca() {
  const buku = (await ambilBuku().catch(() => [])).filter((b) => b.sampul_url).slice(0, 4);
  if (buku.length === 0) return null;
  return (
    <section
      id="pojok-baca"
      aria-labelledby="judul-pojok-baca"
      className="mx-auto w-full max-w-6xl scroll-mt-24 px-4 pt-6 pb-8"
    >
      <div className="bg-brand-soft/55 border-border space-y-8 rounded-3xl border p-6 sm:p-10">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="space-y-3">
            <JudulBagian id="judul-pojok-baca" kecil="Pojok Baca">
              Rak cerita gratis untuk latihan di rumah.
            </JudulBagian>
            <p className="text-muted-foreground max-w-xl text-sm sm:text-base">
              Anak dan orang tua bisa langsung memilih buku cerita tanpa perlu akun. Bukunya dibaca
              di situs sumber.
            </p>
          </div>
          <Button
            asChild
            variant="outline"
            size="lg"
            className="bg-card h-11 rounded-full px-6 text-sm font-bold"
          >
            <Link href="/pojok-baca">
              Lihat semua buku <ArrowRight className="size-4" aria-hidden="true" />
            </Link>
          </Button>
        </div>

        <ul className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          {buku.map((b) => (
            <li
              key={b.id}
              className="bg-card border-border space-y-3 rounded-2xl border p-3 shadow-xs transition-transform duration-200 hover:-translate-y-1 sm:p-4"
            >
              <SampulBuku judul={b.judul} url={b.sampul_url} />
              <div>
                <h3 className="font-heading text-ink font-bold">{b.judul}</h3>
                {b.penulis && <p className="text-muted-foreground text-xs">{b.penulis}</p>}
                <p className="text-muted-foreground mt-1 text-xs">
                  {labelJenjang(b.jenjang_min, b.jenjang_maks)}
                  {b.lisensi && ` · ${b.lisensi}`}
                </p>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
