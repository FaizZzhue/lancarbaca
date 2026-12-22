import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { Logo } from "@/components/logo";
import { Button } from "@/components/ui/button";

/** Kepala halaman umum: beranda dan Pojok Baca tanpa login. */
export function KepalaSitus({ masuk }: { masuk: boolean }) {
  return (
    <header className="bg-background/90 sticky top-0 z-30 border-b backdrop-blur">
      <div className="mx-auto flex h-16 w-full max-w-6xl items-center gap-6 px-4">
        <Logo />
        <nav aria-label="Bagian halaman" className="hidden gap-1 text-sm md:flex">
          {[
            ["/#masalah", "Masalah"],
            ["/#cara-kerja", "Cara kerja"],
            ["/#manfaat", "Manfaat"],
            ["/pojok-baca", "Pojok Baca"],
          ].map(([href, label]) => (
            <Link
              key={href}
              href={href}
              className="text-muted-foreground hover:text-foreground rounded-md px-3 py-2"
            >
              {label}
            </Link>
          ))}
        </nav>
        <div className="ml-auto flex items-center gap-2">
          {masuk ? (
            <Button asChild>
              <Link href="/dasbor">
                Buka dasbor <ArrowRight />
              </Link>
            </Button>
          ) : (
            <>
              <Button asChild variant="ghost">
                <Link href="/masuk">Masuk</Link>
              </Button>
              <Button asChild className="hidden sm:inline-flex">
                <Link href="/daftar">Daftar gratis</Link>
              </Button>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
