import { ArrowRight, BookOpen, Mic } from "lucide-react";
import Link from "next/link";
import { MaskotKelinci } from "@/components/landing/maskot-kancil";
import { Logo } from "@/components/logo";
import { Magnet } from "@/components/reactbits/magnet";
import { Button } from "@/components/ui/button";

/** Ajakan penutup beranda bersama maskot kelinci pembaca untuk mulai berlatih suara & membaca. */
export function BagianAjakan({ masuk }: { masuk: boolean }) {
  return (
    <section aria-labelledby="judul-ajakan" className="mx-auto w-full max-w-6xl px-4 py-14 md:py-18">
      <div className="bg-hero-banner relative overflow-hidden rounded-3xl px-6 py-10 text-white shadow-sm sm:px-12 sm:py-12">
        <div className="relative flex flex-col items-center justify-between gap-8 text-center md:flex-row md:text-left">
          <div className="flex flex-col items-center gap-4 md:flex-row">
            <MaskotKelinci className="w-24 shrink-0 sm:w-28" />
            <div className="max-w-xl space-y-2">
              <h2
                id="judul-ajakan"
                className="font-heading text-2xl font-extrabold text-balance sm:text-4xl"
              >
                Siap mulai petualangan membaca dengan suara?
              </h2>
              <p className="text-white/90">
                Pilih cerita bergambar favoritmu, nyalakan mikrofon, dan raih bintang pertamamu
                sekarang—gratis tanpa perlu akun!
              </p>
            </div>
          </div>

          <div className="flex flex-wrap justify-center gap-3">
            <Magnet>
              <Button
                asChild
                size="lg"
                className="bg-warm hover:bg-warm/90 h-12 rounded-full px-7 text-base font-bold text-white"
              >
                <Link href={masuk ? "/sesi/baru" : "/coba"}>
                  <Mic className="size-4" aria-hidden="true" />
                  {masuk ? "Mulai asesmen" : "Mulai latihan suara"}
                  <ArrowRight className="size-4" aria-hidden="true" />
                </Link>
              </Button>
            </Magnet>
            <Magnet strength={0.18}>
              <Button
                asChild
                size="lg"
                variant="outline"
                className="h-12 rounded-full border-white/60 bg-transparent px-6 text-base text-white hover:bg-white/10 hover:text-white"
              >
                <Link href="/pojok-baca">
                  <BookOpen className="size-4" aria-hidden="true" /> Jelajahi Pojok Baca
                </Link>
              </Button>
            </Magnet>
          </div>
        </div>
      </div>
    </section>
  );
}

export function KakiBeranda() {
  return (
    <footer className="bg-card border-border border-t">
      <div className="text-muted-foreground mx-auto flex w-full max-w-6xl flex-col items-center justify-between gap-4 px-4 py-8 text-center text-sm sm:flex-row sm:text-left">
        <div className="space-y-1.5">
          <Logo />
          <p className="text-xs">
            Sahabat membaca nyaring untuk anak Sekolah Dasar · Gratis &amp; tanpa rekaman audio.
          </p>
        </div>
        <p className="text-xs">
          Karya Tim Dak Lemak Eror, Universitas Multi Data Palembang · IT Competition 2026
        </p>
      </div>
    </footer>
  );
}
