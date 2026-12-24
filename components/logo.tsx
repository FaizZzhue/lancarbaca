import Link from "next/link";
import { cn } from "@/lib/utils";

/** Logotipe LancarBaca dengan ikon buku terbuka berpalet hijau daun lembut. */
export function Logo({ href = "/", className }: { href?: string; className?: string }) {
  return (
    <Link
      href={href}
      className={cn(
        "font-heading focus-visible:ring-ring inline-flex items-center gap-2.5 rounded-lg text-xl font-extrabold outline-none focus-visible:ring-2",
        className,
      )}
      aria-label="LancarBaca, ke beranda"
    >
      <svg viewBox="0 0 36 36" className="size-8 shrink-0" aria-hidden="true">
        <rect width="36" height="36" rx="10" className="fill-brand" />
        <path
          d="M9 12c3-1.1 6-.8 9 1.2 3-2 6-2.3 9-1.2v12.5c-3-1.1-6-.8-9 1.2-3-2-6-2.3-9-1.2z"
          className="fill-white"
        />
        <path d="M18 13.2v12.5" className="stroke-brand" strokeWidth="1.8" />
        <circle cx="27" cy="9" r="3" className="fill-bintang" />
      </svg>
      <span>
        <span className="text-ink">Lancar</span>
        <span className="text-brand">Baca</span>
      </span>
    </Link>
  );
}
