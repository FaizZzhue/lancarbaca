"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { MENU_SITUS } from "@/constants/navigasi";
import { useBagianSitus } from "@/hooks/useBagianSitus";
import { cn } from "@/lib/utils";

export function NavSitus() {
  const path = usePathname();
  const bagian = useBagianSitus(path);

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
