import Image from "next/image";
import { GAYA_NADA } from "@/constants/ilustrasi-cerita";
import { ilustrasiCerita } from "@/lib/ilustrasi-cerita";
import { cn } from "@/lib/utils";

interface SampulCeritaProps {
  id?: string | null;
  judul: string;
  jenjang?: number | null;
  ukuran?: "kecil" | "sedang" | "spanduk";
  prioritas?: boolean;
  className?: string;
}

const RASIO = {
  kecil: "aspect-[16/9]",
  sedang: "aspect-[16/9]",
  spanduk: "aspect-[21/9] sm:aspect-[24/9]",
} as const;

/** Ilustrasi sampul cerita pada kartu bank teks, pemilihan sesi, dan lembar baca. */
export function SampulCerita({
  id,
  judul,
  jenjang,
  ukuran = "sedang",
  prioritas = false,
  className,
}: SampulCeritaProps) {
  const info = ilustrasiCerita({ id, judul, jenjang });
  const gaya = GAYA_NADA[info.nada];

  return (
    <div
      className={cn(
        "relative w-full overflow-hidden rounded-xl border",
        gaya.latar,
        RASIO[ukuran],
        className,
      )}
    >
      <Image
        src={info.src}
        alt={info.alt}
        width={800}
        height={450}
        priority={prioritas}
        sizes={ukuran === "spanduk" ? "(max-width: 768px) 100vw, 896px" : "(max-width: 768px) 100vw, 380px"}
        className="h-full w-full object-cover"
      />
    </div>
  );
}
