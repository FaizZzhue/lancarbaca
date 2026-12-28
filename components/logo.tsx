import Image from "next/image";
import Link from "next/link";
import { cn } from "@/lib/utils";

interface LogoProps {
  href?: string;
  className?: string;
}

export function Logo({ href = "/", className }: LogoProps) {
  return (
    <Link
      href={href}
      className={cn(
        "font-heading focus-visible:ring-ring inline-flex items-center gap-2 rounded-lg text-xl font-bold tracking-[-0.02em] outline-none focus-visible:ring-2",
        className,
      )}
      aria-label="LancarBaca, ke beranda"
    >
      <Image src="/logo-lancarbaca.png" alt="" width={36} height={36} priority className="size-9 shrink-0 object-contain" />
      <span>
        <span className="text-ink">Lancar</span>
        <span className="text-brand">Baca</span>
      </span>
    </Link>
  );
}
