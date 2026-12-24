"use client";

import { BookOpen, LayoutDashboard, Library, Mic, Users, type LucideIcon } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";

export const MENU: { href: string; label: string; pendek?: string; ikon: LucideIcon }[] = [
  { href: "/dasbor", label: "Dasbor", ikon: LayoutDashboard },
  { href: "/kelas", label: "Kelas", ikon: Users },
  { href: "/teks", label: "Bank Teks", ikon: BookOpen },
  { href: "/pojok-baca", label: "Pojok Baca", ikon: Library },
  { href: "/sesi/baru", label: "Mulai Asesmen", pendek: "Asesmen", ikon: Mic },
];

const aktif = (path: string, href: string) => path === href || path.startsWith(`${href}/`);

/** Navigasi atas bergaya pil lembut untuk layar desktop. */
export function NavAtas() {
  const path = usePathname();
  return (
    <nav aria-label="Menu utama" className="hidden items-center gap-1 md:flex">
      {MENU.map(({ href, label }) => {
        const menyala = aktif(path, href);
        return (
          <Link
            key={href}
            href={href}
            aria-current={menyala ? "page" : undefined}
            className={cn(
              "focus-visible:ring-ring rounded-full px-3.5 py-2 text-sm font-medium transition-colors outline-none focus-visible:ring-2",
              menyala
                ? "bg-brand-soft text-brand-ink font-semibold"
                : "text-muted-foreground hover:bg-secondary hover:text-foreground",
            )}
          >
            {label}
          </Link>
        );
      })}
    </nav>
  );
}

/**
 * Navigasi web responsif di bawah kepala halaman untuk layar ponsel (bukan tab bar aplikasi native).
 * Disembunyikan saat siswa sedang membaca (`data-membaca`) agar bebas gangguan.
 */
export function NavResponsif() {
  const path = usePathname();
  return (
    <nav
      aria-label="Menu utama ponsel"
      className="border-border bg-card/90 border-b md:hidden [body:has([data-membaca])_&]:hidden"
    >
      <ul className="mx-auto flex max-w-6xl gap-1.5 overflow-x-auto px-4 py-2">
        {MENU.map(({ href, label, pendek, ikon: Ikon }) => {
          const menyala = aktif(path, href);
          return (
            <li key={href} className="shrink-0">
              <Link
                href={href}
                aria-current={menyala ? "page" : undefined}
                className={cn(
                  "focus-visible:ring-ring inline-flex h-9 items-center gap-1.5 rounded-full px-3 text-xs font-semibold transition-colors outline-none focus-visible:ring-2",
                  menyala
                    ? "bg-brand text-white"
                    : "bg-secondary text-muted-foreground hover:text-foreground",
                )}
              >
                <Ikon className="size-3.5" aria-hidden="true" />
                {pendek ?? label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
