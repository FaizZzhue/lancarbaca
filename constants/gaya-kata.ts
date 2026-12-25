import type { Label } from "@/types/scoring";

export const NAMA_LABEL: Record<Label, string> = {
  benar: "benar",
  salah: "salah",
  terlewat: "terlewat",
  belum_dibaca: "belum dibaca",
};

/**
 * Tipografi per status kata (aksesibel tanpa hanya mengandalkan warna):
 * benar = hijau tegas + latar lembut + garis bawah, salah = merah/oranye + garis bergelombang,
 * terlewat = miring + dicoret.
 */
export const GAYA_LABEL: Record<Label, string> = {
  benar: "bg-brand-soft/65 text-word-benar font-semibold underline decoration-word-benar/60 decoration-2 underline-offset-[0.26em]",
  salah: "bg-warm-soft/85 text-word-salah font-semibold underline decoration-wavy decoration-word-salah decoration-2 underline-offset-[0.26em]",
  terlewat: "bg-secondary/80 text-word-terlewat italic line-through decoration-word-terlewat decoration-2",
  belum_dibaca: "text-ink",
};
