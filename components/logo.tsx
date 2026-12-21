import Link from "next/link";
import { cn } from "@/lib/utils";

/** Logotipe LancarBaca: "Lancar" hitam, "Baca" merah, dengan tanda buku terbuka. */
export function Logo({ href = "/", className }: { href?: string; className?: string }) {
  return (
    <Link
      href={href}
      className={cn(
        "font-heading inline-flex items-center gap-2 text-xl font-extrabold",
        className,
      )}
      aria-label="LancarBaca, ke beranda"
    >
      <svg viewBox="0 0 32 32" className="size-7 shrink-0" aria-hidden="true">
        <rect width="32" height="32" rx="8" className="fill-brand" />
        <path
          d="M8 10.5c2.7-1 5.4-.7 8 1 2.6-1.7 5.3-2 8-1v11c-2.7-1-5.4-.7-8 1-2.6-1.7-5.3-2-8-1z"
          className="fill-white"
        />
        <path d="M16 11.5v11" className="stroke-brand" strokeWidth="1.5" />
      </svg>
      <span>
        <span className="text-ink">Lancar</span>
        <span className="text-brand">Baca</span>
      </span>
    </Link>
  );
}
