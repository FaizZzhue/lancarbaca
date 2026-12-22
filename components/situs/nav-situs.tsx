"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { cn } from "@/lib/utils";

const MENU = [
  { id: "masalah", href: "/#masalah", label: "Masalah" },
  { id: "cara-kerja", href: "/#cara-kerja", label: "Cara kerja" },
  { id: "manfaat", href: "/#manfaat", label: "Manfaat" },
  { id: "pojok-baca", href: "/pojok-baca", label: "Pojok Baca" },
] as const;

/** Garis baca tepat di bawah kepala halaman (tinggi kepala 64px). */
const GARIS = 100;

/** Menu halaman umum; menu yang menyala mengikuti bagian beranda yang sedang dilihat. */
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
    <nav aria-label="Bagian halaman" className="hidden gap-1 text-sm md:flex">
      {MENU.map(({ id, href, label }) => {
        const halaman = path === href;
        const aktif = halaman || (path === "/" && bagian === id);
        // Lompatan di halaman yang sama cukup tautan biasa: Link memuat ulang data beranda dulu.
        const lompat = path === "/" && href.startsWith("/#");
        const Tautan = lompat ? "a" : Link;
        return (
          <Tautan
            key={id}
            href={lompat ? `#${id}` : href}
            aria-current={halaman ? "page" : aktif ? "location" : undefined}
            className={cn(
              "rounded-md px-3 py-2 transition-colors",
              aktif
                ? "bg-accent text-brand font-semibold"
                : "text-muted-foreground hover:text-foreground",
            )}
          >
            {label}
          </Tautan>
        );
      })}
    </nav>
  );
}
