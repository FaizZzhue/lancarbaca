import { ArrowRight, Mic } from "lucide-react";
import Link from "next/link";
import { Logo } from "@/components/logo";
import { Button } from "@/components/ui/button";

/** Beranda sementara; halaman pengenalan lengkap menyusul. */
export default function Beranda() {
  return (
    <div className="flex min-h-dvh flex-col">
      <header className="mx-auto flex h-16 w-full max-w-6xl items-center justify-between px-4">
        <Logo />
        <Button asChild variant="ghost">
          <Link href="/masuk">Masuk</Link>
        </Button>
      </header>
      <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col items-start justify-center gap-6 px-4 py-16">
        <h1 className="font-heading text-4xl leading-tight font-extrabold text-balance sm:text-5xl">
          Ukur kelancaran membaca siswa dalam <span className="text-brand">satu menit</span>.
        </h1>
        <p className="text-muted-foreground max-w-xl text-lg">
          Siswa membaca nyaring, LancarBaca mendengarkan dan menghitung kata benar per menit serta
          akurasi secara otomatis. Guru tinggal memeriksa dan menyimpan hasilnya.
        </p>
        <div className="flex flex-wrap gap-3">
          <Button asChild size="lg" className="h-12 px-6 text-base">
            <Link href="/daftar">
              Daftar sebagai guru <ArrowRight />
            </Link>
          </Button>
          <Button asChild size="lg" variant="outline" className="h-12 px-6 text-base">
            <Link href="/coba">
              <Mic /> Coba tanpa akun
            </Link>
          </Button>
        </div>
      </main>
    </div>
  );
}
