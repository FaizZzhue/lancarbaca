import { BookOpen } from "lucide-react";
import { cn } from "@/lib/utils";

const WARNA = [
  "bg-rose-100 text-rose-900",
  "bg-amber-100 text-amber-900",
  "bg-emerald-100 text-emerald-900",
  "bg-sky-100 text-sky-900",
  "bg-violet-100 text-violet-900",
];
const warna = (judul: string) =>
  WARNA[[...judul].reduce((n, c) => n + c.charCodeAt(0), 0) % WARNA.length];

/** Sampul dari situs sumber, atau sampul bawaan bergambar judul bila tidak ada. */
export function SampulBuku({ judul, url }: { judul: string; url: string | null }) {
  if (url) {
    return (
      <div className="bg-muted flex aspect-[16/9] items-center justify-center overflow-hidden rounded-lg">
        {/* eslint-disable-next-line @next/next/no-img-element -- sampul dari domain luar, tidak disalin ke server kami */}
        <img
          src={url}
          alt=""
          loading="lazy"
          referrerPolicy="no-referrer"
          className="h-full w-full object-contain"
        />
      </div>
    );
  }
  return (
    <div
      aria-hidden="true"
      className={cn(
        "flex aspect-[16/9] flex-col items-center justify-center gap-3 rounded-lg p-4 text-center",
        warna(judul),
      )}
    >
      <BookOpen className="size-8 opacity-70" />
      <span className="font-reading line-clamp-3 text-lg leading-snug font-semibold">{judul}</span>
    </div>
  );
}
