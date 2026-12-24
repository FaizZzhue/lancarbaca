"use client";

import { AnimatePresence, motion, MotionConfig } from "framer-motion";
import { BookOpen, LayoutDashboard, Library, LogOut, Menu, Mic, Users, X, type LucideIcon } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { keluar } from "@/app/(auth)/actions";
import { MenuAkun } from "@/components/app/menu-akun";
import { Logo } from "@/components/logo";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export const MENU_SIDEBAR: readonly { href: string; label: string; ikon: LucideIcon }[] = [
  { href: "/dasbor", label: "Dasbor", ikon: LayoutDashboard },
  { href: "/kelas", label: "Kelas & Siswa", ikon: Users },
  { href: "/teks", label: "Bank Teks", ikon: BookOpen },
  { href: "/pojok-baca", label: "Pojok Baca", ikon: Library },
] as const;

export interface ProfilSidebar {
  nama: string;
  sekolah: string | null;
}

interface IsiSidebarProps {
  path: string;
  profil: ProfilSidebar | null;
  onPilih?: () => void;
}

const aktif = (path: string, href: string) => path === href || path.startsWith(`${href}/`);
const inisial = (nama: string) => nama.split(/\s+/).filter(Boolean).slice(0, 2).map((k) => k[0]?.toUpperCase()).join("");

/** Sidebar area guru; disembunyikan otomatis selama sesi membaca aktif (`data-membaca`). */
export function SidebarGuru({ profil }: { profil: ProfilSidebar | null }) {
  const path = usePathname();
  const [laciTerbuka, setLaciTerbuka] = useState(false);

  return (
    <MotionConfig reducedMotion="user">
      <aside aria-label="Navigasi guru" className="bg-sidebar border-sidebar-border sticky top-0 hidden h-dvh w-64 shrink-0 flex-col border-r md:flex [body:has([data-membaca])_&]:hidden">
        <IsiSidebar path={path} profil={profil} />
      </aside>

      <header className="bg-card/95 border-border sticky top-0 z-40 flex h-15 items-center gap-3 border-b px-4 backdrop-blur md:hidden [body:has([data-membaca])_&]:hidden">
        <button type="button" onClick={() => setLaciTerbuka(true)} aria-label="Buka menu navigasi" aria-expanded={laciTerbuka} className="hover:bg-secondary focus-visible:ring-ring flex size-10 cursor-pointer items-center justify-center rounded-xl transition-colors outline-none focus-visible:ring-2">
          <Menu className="size-5" aria-hidden="true" />
        </button>
        <Logo href="/dasbor" />
        <div className="ml-auto">{profil && <MenuAkun {...profil} />}</div>
      </header>

      <AnimatePresence>
        {laciTerbuka && (
          <div className="fixed inset-0 z-50 md:hidden">
            <motion.button type="button" aria-label="Tutup menu navigasi" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setLaciTerbuka(false)} className="bg-ink/35 absolute inset-0 backdrop-blur-[2px]" />
            <motion.aside aria-label="Menu navigasi ponsel" initial={{ x: "-100%" }} animate={{ x: 0 }} exit={{ x: "-100%" }} transition={{ type: "spring", stiffness: 320, damping: 32 }} className="bg-sidebar border-sidebar-border relative flex h-full w-72 max-w-[85vw] flex-col border-r shadow-xl">
              <button type="button" onClick={() => setLaciTerbuka(false)} aria-label="Tutup menu" className="hover:bg-secondary focus-visible:ring-ring absolute top-3.5 right-3.5 flex size-9 cursor-pointer items-center justify-center rounded-full transition-colors outline-none focus-visible:ring-2">
                <X className="size-5" aria-hidden="true" />
              </button>
              <IsiSidebar path={path} profil={profil} onPilih={() => setLaciTerbuka(false)} />
            </motion.aside>
          </div>
        )}
      </AnimatePresence>
    </MotionConfig>
  );
}

function IsiSidebar({ path, profil, onPilih }: IsiSidebarProps) {
  const diSesi = aktif(path, "/sesi");

  return (
    <div className="flex h-full flex-col p-4">
      <div className="px-2 pt-1 pb-5"><Logo href="/dasbor" /></div>

      <Button asChild className={cn("mb-5 h-11 w-full justify-center rounded-full font-semibold shadow-xs", diSesi && "ring-brand/30 ring-2")}>
        <Link href="/sesi/baru" onClick={onPilih}><Mic className="size-4" aria-hidden="true" /> Mulai Asesmen</Link>
      </Button>

      <nav aria-label="Menu utama" className="flex-1 space-y-1">
        {MENU_SIDEBAR.map(({ href, label, ikon: Ikon }) => {
          const menyala = aktif(path, href);
          return (
            <Link
              key={href}
              href={href}
              onClick={onPilih}
              aria-current={menyala ? "page" : undefined}
              className={cn(
                "focus-visible:ring-ring flex items-center gap-3 rounded-2xl px-3.5 py-2.5 text-sm font-medium transition-colors outline-none focus-visible:ring-2",
                menyala ? "bg-brand-soft text-brand-ink font-bold" : "text-muted-foreground hover:bg-secondary hover:text-ink",
              )}
            >
              <Ikon className={cn("size-4.5 shrink-0", menyala ? "text-brand" : "text-muted-foreground")} aria-hidden="true" />
              <span className="min-w-0 truncate">{label}</span>
            </Link>
          );
        })}
      </nav>

      {profil && (
        <div className="border-sidebar-border mt-4 border-t pt-4">
          <div className="bg-card border-border flex items-center gap-3 rounded-2xl border p-2.5">
            <span className="bg-hero-banner flex size-9 shrink-0 items-center justify-center rounded-full text-xs font-bold text-white">{inisial(profil.nama) || "G"}</span>
            <div className="min-w-0 flex-1">
              <p className="text-ink truncate text-sm font-semibold">{profil.nama}</p>
              {profil.sekolah && <p className="text-muted-foreground truncate text-[11px]">{profil.sekolah}</p>}
            </div>
            <form action={keluar}>
              <button type="submit" aria-label="Keluar dari akun" title="Keluar" className="text-muted-foreground hover:bg-warm-soft hover:text-warm-ink focus-visible:ring-ring flex size-8 cursor-pointer items-center justify-center rounded-xl transition-colors outline-none focus-visible:ring-2">
                <LogOut className="size-4" aria-hidden="true" />
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
