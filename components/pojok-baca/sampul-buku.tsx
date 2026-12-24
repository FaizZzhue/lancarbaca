import { BookOpen } from "lucide-react";
import { cn } from "@/lib/utils";

const NADA_FALLBACK = ["bg-brand-soft text-brand-ink", "bg-warm-soft text-warm-ink", "bg-sky-soft text-sky-ink", "bg-lavender-soft text-lavender-ink"] as const;
const pilihNada = (judul: string) => NADA_FALLBACK[[...judul].reduce((n, c) => n + c.charCodeAt(0), 0) % NADA_FALLBACK.length];

interface SampulBukuProps {
  judul: string;
  url: string | null;
  className?: string;
}

export function SampulBuku({ judul, url, className }: SampulBukuProps) {
  if (url) {
    return (
      <div className={cn("bg-secondary/60 flex aspect-[4/3] items-center justify-center overflow-hidden rounded-2xl", className)}>
        {/* eslint-disable-next-line @next/next/no-img-element -- sampul dari domain luar, tidak disalin ke server kami */}
        <img src={url} alt="" loading="lazy" referrerPolicy="no-referrer" className="h-full w-full object-cover" />
      </div>
    );
  }
  return (
    <div aria-hidden="true" className={cn("flex aspect-[4/3] flex-col items-center justify-center gap-3 rounded-2xl p-5 text-center", pilihNada(judul), className)}>
      <BookOpen className="size-7 opacity-75" />
      <span className="font-reading line-clamp-3 text-base leading-snug font-semibold">{judul}</span>
    </div>
  );
}
