"use client";

import { AnimatePresence, motion, MotionConfig } from "framer-motion";
import { ArrowRight, Menu, Mic, X } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { MENU_SITUS } from "@/constants/navigasi";
import { useBagianSitus } from "@/hooks/useBagianSitus";
import { cn } from "@/lib/utils";

interface NavSitusPonselProps {
  masuk: boolean;
}

export function NavSitusPonsel({ masuk }: NavSitusPonselProps) {
  const path = usePathname();
  const bagian = useBagianSitus(path);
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
                      <>Buka dashboard <ArrowRight className="size-4" aria-hidden="true" /></>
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
