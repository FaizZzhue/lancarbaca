"use client";

import { Mic } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { MenuAkun } from "@/components/app/menu-akun";
import { Logo } from "@/components/logo";
import { Button } from "@/components/ui/button";
import { MENU_SIDEBAR_GURU } from "@/constants/navigasi";
import { navAktif } from "@/lib/nav-guru";
import { cn } from "@/lib/utils";

interface NavSidebarGuruProps {
  profil: { nama: string; sekolah: string | null } | null;
}

/** Sidebar navigasi tetap di sisi kiri untuk tampilan desktop area guru. */
export function NavSidebarGuru({ profil }: NavSidebarGuruProps) {
  const path = usePathname();
  const asesmenAktif = navAktif(path, "/asesmen");

  return (
    <aside
      aria-label="Navigasi desktop guru"
      className="bg-sidebar border-sidebar-border sticky top-0 hidden h-dvh w-64 shrink-0 flex-col border-r md:flex [body:has([data-membaca])_&]:hidden"
    >
      <div className="border-sidebar-border flex h-16 items-center border-b px-5">
        <Logo href="/dasbor" />
      </div>

      <div className="px-4 pt-4">
        <Button
          asChild
          className={cn(
            "h-11 w-full rounded-full font-bold text-white shadow-sm",
            asesmenAktif ? "bg-warm hover:bg-warm/90" : "bg-brand hover:bg-brand/90",
          )}
        >
          <Link href="/asesmen">
            <Mic className="size-4" aria-hidden="true" /> Mulai Asesmen
          </Link>
        </Button>
      </div>

      <nav aria-label="Menu utama guru" className="flex-1 space-y-1 px-3 py-4">
        {MENU_SIDEBAR_GURU.map(({ href, label, ikon: Ikon }) => {
          const aktif = navAktif(path, href);
          return (
            <Link
              key={href}
              href={href}
              aria-current={aktif ? "page" : undefined}
              className={cn(
                "focus-visible:ring-ring flex h-11 items-center gap-3 rounded-2xl px-3.5 text-sm font-semibold transition-colors outline-none focus-visible:ring-2",
                aktif
                  ? "bg-brand-soft text-brand-ink"
                  : "text-muted-foreground hover:bg-secondary hover:text-ink",
              )}
            >
              <Ikon className="size-4.5 shrink-0" aria-hidden="true" />
              <span>{label}</span>
            </Link>
          );
        })}
      </nav>

      {profil && (
        <div className="border-sidebar-border flex items-center gap-3 border-t px-4 py-3.5">
          <MenuAkun {...profil} />
          <div className="min-w-0 flex-1">
            <p className="text-ink truncate text-sm font-semibold">{profil.nama}</p>
            {profil.sekolah && (
              <p className="text-muted-foreground truncate text-xs">{profil.sekolah}</p>
            )}
          </div>
        </div>
      )}
    </aside>
  );
}
