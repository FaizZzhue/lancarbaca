import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { Logo } from "@/components/logo";
import { NavSitus } from "@/components/situs/nav-situs";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

/** Kepala halaman umum bergaya bilah kapsul putih mengambang (beranda & Pojok Baca). */
export function KepalaSitus({ masuk, diAtasHero }: { masuk: boolean; diAtasHero?: boolean }) {
  return (
    <header
      className={cn(
        "z-30 w-full px-3 pt-4 sm:px-6",
        diAtasHero ? "fixed top-0 inset-x-0" : "sticky top-0",
      )}
    >
      <div className="bg-card/95 border-border/80 mx-auto flex h-15 w-full max-w-6xl items-center gap-4 rounded-full border px-4 shadow-md shadow-black/5 backdrop-blur sm:px-6">
        <Logo />
        <div className="mx-auto">
          <NavSitus />
        </div>
        <div className="flex items-center gap-2">
          {masuk ? (
            <Button
              asChild
              className="bg-warm hover:bg-warm/90 h-10 rounded-full px-5 font-semibold text-white"
            >
              <Link href="/dasbor">
                Buka dasbor <ArrowRight className="size-4" aria-hidden="true" />
              </Link>
            </Button>
          ) : (
            <>
              <Button asChild variant="ghost" className="h-10 rounded-full px-4">
                <Link href="/masuk">Masuk</Link>
              </Button>
              <Button
                asChild
                className="bg-warm hover:bg-warm/90 hidden h-10 rounded-full px-5 font-semibold text-white sm:inline-flex"
              >
                <Link href="/daftar">Daftar gratis</Link>
              </Button>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
