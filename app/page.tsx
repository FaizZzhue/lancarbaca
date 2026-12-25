import { BagianAjakan } from "@/components/landing/bagian-ajakan";
import { KakiBeranda } from "@/components/landing/kaki-beranda";
import { FaktaSeruMembaca } from "@/components/landing/fakta-seru-membaca";
import { HeroInteraktif } from "@/components/landing/hero-interaktif";
import { PeranInteraktif } from "@/components/landing/peran-interaktif";
import { PetaPetualangan } from "@/components/landing/peta-petualangan";
import { RakPojokBaca } from "@/components/landing/rak-pojok-baca";
import { TamanCerita } from "@/components/landing/taman-cerita";
import { LompatKonten } from "@/components/lompat-konten";
import { ClickSpark } from "@/components/reactbits/click-spark";
import { KepalaSitus } from "@/components/situs/kepala-situs";
import { ambilBuku } from "@/lib/koleksi-buku";
import { createClient } from "@/lib/supabase/server";

/** Halaman beranda publik LancarBaca: penuh cerita, permainan kata, fakta seru, dan latihan suara anak. */
export default async function Beranda() {
  const supabase = await createClient();
  const [masuk, daftarBuku] = await Promise.all([
    supabase ? supabase.auth.getUser().then((r) => Boolean(r.data.user)) : Promise.resolve(false),
    ambilBuku().catch(() => []),
  ]);
  const bukuSampul = daftarBuku.filter((b) => b.sampul_url).slice(0, 4);

  return (
    <ClickSpark className="flex min-h-dvh flex-col">
      <LompatKonten />
      <KepalaSitus masuk={masuk} diAtasHero />
      <main id="konten" tabIndex={-1} className="flex-1 overflow-x-clip outline-none">
        <HeroInteraktif masuk={masuk} />
        <PetaPetualangan />
        <TamanCerita />
        <FaktaSeruMembaca />
        <PeranInteraktif />
        {bukuSampul.length > 0 && <RakPojokBaca buku={bukuSampul} />}
        <BagianAjakan masuk={masuk} />
      </main>
      <KakiBeranda />
    </ClickSpark>
  );
}
