/** Nama dan gaya tampilan label kata; dipakai komponen server maupun klien. */
import type { Label } from "./scoring";

export const NAMA_LABEL: Record<Label, string> = {
  benar: "benar",
  salah: "salah",
  terlewat: "terlewat",
  belum_dibaca: "belum dibaca",
};
/**
 * Gaya per status. Setiap status punya penanda selain warna (aksesibilitas):
 * benar = garis bawah tipis, salah = garis bawah bergelombang, terlewat = dicoret.
 */
export const GAYA_LABEL: Record<Label, string> = {
  benar: "text-word-benar underline decoration-word-benar/50 decoration-2 underline-offset-[0.3em]",
  salah:
    "text-word-salah underline decoration-wavy decoration-word-salah decoration-2 underline-offset-[0.3em]",
  terlewat: "text-word-terlewat line-through decoration-word-terlewat decoration-2",
  belum_dibaca: "text-foreground",
};
