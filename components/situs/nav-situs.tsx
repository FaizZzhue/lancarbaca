"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { cn } from "@/lib/utils";

const MENU = [
  { id: "cara-kerja", href: "/#cara-kerja", label: "Petualangan" },
  { id: "taman-cerita", href: "/#taman-cerita", label: "Taman Cerita" },
  { id: "fakta-seru", href: "/#fakta-seru", label: "Fakta Seru" },
  { id: "pojok-baca", href: "/pojok-baca", label: "Pojok Baca" },
] as const;

/** Garis baca tepat di bawah bilah navigasi mengambang. */
const GARIS = 112;

/** Menu halaman umum; sorotan mengikuti bagian beranda yang sedang dilihat. */
export function NavSitus() {
  const path = usePathname();
  const [bagian, setBagian] = useState<string | null>(null);

  useEffect(() => {
    if (path !== "/") return;
    const hitung = () => {
      const terlihat = MENU.find(({ id }) => {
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

  return (
    <nav aria-label="Bagian halaman" className="hidden items-center gap-1 text-sm md:flex">
      {MENU.map(({ id, href, label }) => {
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
              aktif
                ? "bg-brand-soft text-brand-ink font-semibold"
                : "text-muted-foreground hover:bg-secondary hover:text-foreground",
            )}
          >
            {label}
          </Tautan>
        );
      })}
    </nav>
  );
}
