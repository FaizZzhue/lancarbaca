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

/** Navigasi atas untuk layar lebar. */
export function NavAtas() {
  const path = usePathname();
  return (
    <nav aria-label="Menu utama" className="hidden items-center gap-1 md:flex">
      {MENU.map(({ href, label }) => (
        <Link
          key={href}
          href={href}
          aria-current={aktif(path, href) ? "page" : undefined}
          className={cn(
            "rounded-md px-3 py-2 text-sm font-medium transition-colors",
            aktif(path, href)
              ? "bg-secondary text-foreground"
              : "text-muted-foreground hover:text-foreground",
          )}
        >
          {label}
        </Link>
      ))}
    </nav>
  );
}

/** Bilah tab bawah untuk ponsel; disembunyikan hanya selama siswa membaca (`data-membaca`). */
export function NavBawah() {
  const path = usePathname();
  return (
    <nav
      aria-label="Menu utama"
      className="bg-background/95 fixed inset-x-0 bottom-0 z-40 border-t pb-[env(safe-area-inset-bottom)] backdrop-blur md:hidden [body:has([data-membaca])_&]:hidden"
    >
      <ul className="grid grid-cols-5">
        {MENU.map(({ href, label, pendek, ikon: Ikon }) => (
          <li key={href}>
            <Link
              href={href}
              aria-current={aktif(path, href) ? "page" : undefined}
              className={cn(
                "flex min-h-14 flex-col items-center justify-center gap-0.5 text-center text-[11px] leading-tight font-medium",
                aktif(path, href) ? "text-primary" : "text-muted-foreground",
              )}
            >
              <Ikon className="size-5" aria-hidden="true" />
              {pendek ?? label}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
