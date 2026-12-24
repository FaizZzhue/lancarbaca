import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { MaskotKelinci } from "@/components/landing/maskot-kancil";
import { Logo } from "@/components/logo";
import { Button } from "@/components/ui/button";

export function JudulBagian({
  id,
  kecil,
  children,
}: {
  id: string;
  kecil: string;
  children: React.ReactNode;
}) {
  return (
    <div className="max-w-2xl space-y-2.5">
      <p className="bg-brand-soft text-brand-ink inline-flex rounded-full px-4 py-1 text-xs font-bold tracking-wide uppercase">
        {kecil}
      </p>
      <h2 id={id} className="font-heading text-ink text-3xl font-extrabold text-balance sm:text-4xl">
        {children}
      </h2>
    </div>
  );
}

/** Ajakan penutup beranda bersama maskot kelinci pembaca. */
export function BagianAjakan({ masuk }: { masuk: boolean }) {
  return (
    <section aria-labelledby="judul-ajakan" className="mx-auto w-full max-w-6xl px-4 py-14 md:py-18">
      <div className="bg-hero-banner relative overflow-hidden rounded-3xl px-6 py-10 text-white sm:px-12 sm:py-12">
        <div className="relative flex flex-col items-center justify-between gap-8 text-center md:flex-row md:text-left">
          <div className="flex flex-col items-center gap-4 md:flex-row">
            <MaskotKelinci className="w-24 shrink-0 sm:w-28" />
            <div className="max-w-xl space-y-2">
              <h2
                id="judul-ajakan"
                className="font-heading text-2xl font-extrabold text-balance sm:text-4xl"
              >
                Siap mulai petualangan membaca hari ini?
              </h2>
              <p className="text-white/90">
                Buat kelas, tempel daftar nama siswa, dan jalankan sesi membaca pertama dalam
                beberapa menit.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap justify-center gap-3">
            <Button
              asChild
              size="lg"
              className="bg-warm hover:bg-warm/90 h-12 rounded-full px-7 text-base font-bold text-white"
            >
              <Link href={masuk ? "/dasbor" : "/daftar"}>
                {masuk ? "Buka dasbor" : "Daftar gratis"}
                <ArrowRight className="size-4" aria-hidden="true" />
              </Link>
            </Button>
            {!masuk && (
              <Button
                asChild
                size="lg"
                variant="outline"
                className="h-12 rounded-full border-white/60 bg-transparent px-6 text-base text-white hover:bg-white/10 hover:text-white"
              >
                <Link href="/masuk">Masuk guru</Link>
              </Button>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}

export function KakiBeranda() {
  return (
    <footer className="bg-card border-border border-t">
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
