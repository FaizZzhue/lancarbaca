import { ArrowRight, Mic } from "lucide-react";
import Link from "next/link";
import { Logo } from "@/components/logo";
import { NavSitus } from "@/components/situs/nav-situs";
import { NavSitusPonsel } from "@/components/situs/nav-situs-ponsel";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface KepalaSitusProps {
  masuk: boolean;
  diAtasHero?: boolean;
}

export function KepalaSitus({ masuk, diAtasHero }: KepalaSitusProps) {
  return (
    <header className={cn("z-30 w-full px-3 pt-4 sm:px-6", diAtasHero ? "fixed inset-x-0 top-0" : "sticky top-0")}>
      <div className="bg-card/95 border-border/80 relative mx-auto flex h-15 w-full max-w-6xl items-center gap-4 rounded-full border px-4 shadow-md shadow-black/5 backdrop-blur sm:px-6">
        <Logo />
        <div className="mx-auto">
          <NavSitus />
        </div>
        <div className="flex items-center gap-2">
          <Button asChild className="bg-warm hover:bg-warm/90 hidden h-10 rounded-full px-5 font-semibold text-white md:inline-flex">
            <Link href={masuk ? "/dasbor" : "/coba"}>
              {masuk ? (
                <>Buka dashboard <ArrowRight className="size-4" aria-hidden="true" /></>
              ) : (
                <><Mic className="size-4" aria-hidden="true" /> Mulai Latihan</>
              )}
            </Link>
          </Button>
          <NavSitusPonsel masuk={masuk} />
        </div>
      </div>
    </header>
  );
}
