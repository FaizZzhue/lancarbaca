"use client";

import { AnimatePresence, motion, MotionConfig } from "framer-motion";
import { ArrowRight, Menu, Mic, X } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export const MENU_SITUS = [
  { id: "cara-kerja", href: "/#cara-kerja", label: "Petualangan" },
  { id: "taman-cerita", href: "/#taman-cerita", label: "Taman Cerita" },
  { id: "fakta-seru", href: "/#fakta-seru", label: "Fakta Seru" },
  { id: "pojok-baca", href: "/pojok-baca", label: "Pojok Baca" },
] as const;

const GARIS = 112;

function useBagianAktif(path: string) {
  const [bagian, setBagian] = useState<string | null>(null);

  useEffect(() => {
    if (path !== "/") return;
    const hitung = () => {
      const terlihat = MENU_SITUS.find(({ id }) => {
        const kotak = document.getElementById(id)?.getBoundingClientRect();
        return kotak && kotak.top <= GARIS && kotak.bottom > GARIS;
      });
      setBagian(terlihat?.id ?? null);
    };
    hitung();
    window.addEventListener("scroll", hitung, { passive: true });
    window.addEventListener("resize", hitung);
    return () => {
      window.removeEventListener("scroll", hitung);
      window.removeEventListener("resize", hitung);
    };
  }, [path]);

  return bagian;
}

export function NavSitus() {
  const path = usePathname();
  const bagian = useBagianAktif(path);

  return (
    <nav aria-label="Bagian halaman" className="hidden items-center gap-1 text-sm md:flex">
      {MENU_SITUS.map(({ id, href, label }) => {
        const halaman = path === href;
        const aktif = halaman || (path === "/" && bagian === id);
        const lompat = path === "/" && href.startsWith("/#");
        const Tautan = lompat ? "a" : Link;
        return (
          <Tautan
            key={id}
            href={lompat ? `#${id}` : href}
            aria-current={halaman ? "page" : aktif ? "location" : undefined}
            className={cn(
              "focus-visible:ring-ring rounded-full px-3.5 py-2 font-medium transition-colors outline-none focus-visible:ring-2",
              aktif ? "bg-brand-soft text-brand-ink font-semibold" : "text-muted-foreground hover:bg-secondary hover:text-foreground",
            )}
          >
            {label}
          </Tautan>
        );
      })}
    </nav>
  );
}

export function NavSitusPonsel({ masuk }: { masuk: boolean }) {
  const path = usePathname();
  const bagian = useBagianAktif(path);
  const [terbuka, setTerbuka] = useState(false);

  return (
    <MotionConfig reducedMotion="user">
      <div className="md:hidden">
        <button
          type="button"
          onClick={() => setTerbuka((v) => !v)}
          aria-expanded={terbuka}
          aria-label={terbuka ? "Tutup menu navigasi" : "Buka menu navigasi"}
          className="hover:bg-secondary focus-visible:ring-ring flex size-10 cursor-pointer items-center justify-center rounded-full transition-colors outline-none focus-visible:ring-2"
        >
          {terbuka ? <X className="size-5" aria-hidden="true" /> : <Menu className="size-5" aria-hidden="true" />}
        </button>

        <AnimatePresence>
          {terbuka && (
            <motion.nav
              aria-label="Menu navigasi ponsel"
              initial={{ opacity: 0, y: -8, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -8, scale: 0.98 }}
              transition={{ duration: 0.18 }}
              className="bg-card/98 border-border absolute inset-x-3 top-[4.75rem] rounded-3xl border p-3 shadow-lg backdrop-blur sm:inset-x-6"
            >
              <ul className="space-y-1">
                {MENU_SITUS.map(({ id, href, label }) => {
                  const halaman = path === href;
                  const aktif = halaman || (path === "/" && bagian === id);
                  const lompat = path === "/" && href.startsWith("/#");
                  const Tautan = lompat ? "a" : Link;
                  return (
                    <li key={id}>
                      <Tautan
                        href={lompat ? `#${id}` : href}
                        onClick={() => setTerbuka(false)}
                        aria-current={halaman ? "page" : aktif ? "location" : undefined}
                        className={cn(
                          "focus-visible:ring-ring flex h-11 items-center rounded-2xl px-4 text-sm font-semibold transition-colors outline-none focus-visible:ring-2",
                          aktif ? "bg-brand-soft text-brand-ink" : "text-ink hover:bg-secondary",
                        )}
                      >
                        {label}
                      </Tautan>
                    </li>
                  );
                })}
              </ul>
              <div className="border-border mt-2.5 border-t pt-2.5">
                <Button asChild className="bg-warm hover:bg-warm/90 h-11 w-full rounded-full font-semibold text-white">
                  <Link href={masuk ? "/dasbor" : "/coba"} onClick={() => setTerbuka(false)}>
                    {masuk ? (
                      <>Buka dasbor <ArrowRight className="size-4" aria-hidden="true" /></>
                    ) : (
                      <><Mic className="size-4" aria-hidden="true" /> Mulai Latihan Suara</>
                    )}
                  </Link>
                </Button>
              </div>
            </motion.nav>
          )}
        </AnimatePresence>
      </div>
    </MotionConfig>
  );
}
