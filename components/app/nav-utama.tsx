"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { MENU_BAWAH_GURU } from "@/constants/navigasi";
import { navAktif } from "@/lib/nav-guru";
import { cn } from "@/lib/utils";

/** Bilah navigasi kapsul mengambang khusus layar ponsel area guru; tersembunyi saat sesi membaca aktif. */
export function NavBawahGuru() {
  const path = usePathname();

  return (
    <nav
      aria-label="Menu utama ponsel guru"
      className="pointer-events-none fixed inset-x-0 bottom-0 z-40 flex justify-center px-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] md:hidden [body:has([data-membaca])_&]:hidden"
    >
      <ul className="bg-card/95 border-border pointer-events-auto flex w-full max-w-md items-center justify-around gap-1 rounded-full border p-1.5 shadow-lg shadow-black/10 backdrop-blur">
        {MENU_BAWAH_GURU.map(({ href, labelSingkat, ikon: Ikon, utama }) => {
          const menyala = navAktif(path, href);
          if (utama) {
            return (
              <li key={href}>
                <Link
                  href={href}
                  prefetch={false}
                  aria-label="Mulai asesmen"
                  aria-current={menyala ? "page" : undefined}
                  className={cn(
                    "focus-visible:ring-ring flex h-12 items-center gap-1.5 rounded-full px-4 text-xs font-bold shadow-sm transition-colors outline-none focus-visible:ring-2",
                    menyala ? "bg-warm text-white" : "bg-brand hover:bg-brand/90 text-white",
                  )}
                >
                  <Ikon className="size-4.5 shrink-0" aria-hidden="true" />
                  <span>{labelSingkat}</span>
                </Link>
              </li>
            );
          }
          return (
            <li key={href}>
              <Link
                href={href}
                prefetch={false}
                aria-current={menyala ? "page" : undefined}
                className={cn(
                  "focus-visible:ring-ring flex min-w-13 flex-col items-center justify-center gap-0.5 rounded-full px-2.5 py-1.5 text-[11px] font-semibold transition-colors outline-none focus-visible:ring-2",
                  menyala ? "bg-brand-soft text-brand-ink" : "text-muted-foreground hover:text-ink",
                )}
              >
                <Ikon className="size-4.5 shrink-0" aria-hidden="true" />
                <span>{labelSingkat}</span>
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
