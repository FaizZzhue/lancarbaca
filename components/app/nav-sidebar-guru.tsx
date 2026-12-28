"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { MenuAkun } from "@/components/app/menu-akun";
import { Logo } from "@/components/logo";
import { MENU_SIDEBAR_GURU } from "@/constants/navigasi";
import { navAktif } from "@/lib/nav-guru";
import { cn } from "@/lib/utils";

interface NavSidebarGuruProps {
  profil: { nama: string; sekolah: string | null; avatarUrl?: string | null } | null;
}

/** Sidebar navigasi tetap di sisi kiri untuk tampilan desktop area guru. */
export function NavSidebarGuru({ profil }: NavSidebarGuruProps) {
  const path = usePathname();

  return (
    <aside
      aria-label="Navigasi desktop guru"
      className="bg-sidebar border-sidebar-border sticky top-0 hidden h-dvh w-64 shrink-0 flex-col border-r md:flex [body:has([data-membaca])_&]:hidden"
    >
      <div className="border-sidebar-border flex h-16 items-center border-b px-5">
        <Logo href="/dasbor" />
      </div>

      <nav aria-label="Menu utama guru" className="flex-1 space-y-1 px-3 py-4">
        {MENU_SIDEBAR_GURU.map(({ href, label, ikon: Ikon }) => {
          const aktif = navAktif(path, href);
          return (
            <Link
              key={href}
              href={href}
              prefetch={false}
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
        <div className="border-sidebar-border border-t p-3">
          <MenuAkun {...profil} lengkap />
        </div>
      )}
    </aside>
  );
}
