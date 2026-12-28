import type { AksenJenjang } from "@/types/asesmen";

/** Acuan awal KCPM per jenjang dari Kusumaningtyas dkk. (2025). */
export const TARGET_ACUAN: Readonly<Record<number, number>> = { 2: 66, 3: 81, 4: 122 };

export const JENJANG = [1, 2, 3, 4, 5, 6] as const;

export const AKSEN_DEFAULT: AksenJenjang = {
  lencana: "bg-brand-soft text-brand-ink",
  strip: "bg-brand",
  sorot: "rgba(46, 125, 71, 0.14)",
};

export const AKSEN_PER_JENJANG: Record<number, AksenJenjang> = {
  1: { lencana: "bg-brand-soft text-brand-ink", strip: "bg-brand", sorot: "rgba(46, 125, 71, 0.14)" },
  2: { lencana: "bg-sky-soft text-sky-ink", strip: "bg-sky-brand", sorot: "rgba(45, 134, 198, 0.14)" },
  3: { lencana: "bg-warm-soft text-warm-ink", strip: "bg-warm", sorot: "rgba(217, 119, 32, 0.14)" },
  4: { lencana: "bg-lavender-soft text-lavender-ink", strip: "bg-lavender-ink", sorot: "rgba(124, 92, 191, 0.14)" },
  5: { lencana: "bg-brand-soft text-brand-ink", strip: "bg-brand", sorot: "rgba(46, 125, 71, 0.14)" },
  6: { lencana: "bg-sky-soft text-sky-ink", strip: "bg-sky-brand", sorot: "rgba(45, 134, 198, 0.14)" },
};
